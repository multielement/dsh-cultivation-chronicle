export const USAGE_PROJECTION_KEY = 'cultivationUsage'
export const USAGE_SEGMENT_LIMIT = 256

function isRecord(value) { return value !== null && typeof value === 'object' && !Array.isArray(value) }
function isCount(value) { return Number.isSafeInteger(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER }
function expect(condition, label) { if (!condition) throw new TypeError(`cultivationUsage: invalid ${label}`) }
function routeOf(value) {
  return {
    provider: typeof value?.provider === 'string' && value.provider.trim() ? value.provider.trim().slice(0, 160) : 'unknown',
    model: typeof value?.model === 'string' && value.model.trim() ? value.model.trim().slice(0, 160) : 'unknown',
  }
}
function usageOf(event) {
  if (event.type === 'assistant/message' && event.data.usage !== undefined) return event.data.usage
  for (let index = (event.data.stream || []).length - 1; index >= 0; index--) {
    const item = event.data.stream[index]
    if (item?.type === 'chunk' && item.chunk?.type === 'usage') return item.chunk.usage
  }
  return undefined
}
function tokensOf(usage) {
  if (!isRecord(usage)) return null
  const values = [usage.inputTokens, usage.outputTokens, usage.cacheReadTokens ?? 0, usage.cacheWriteTokens ?? 0]
  if (!values.every(isCount)) return null
  const total = values.reduce((sum, value) => sum + value, 0)
  return Number.isSafeInteger(total) ? total : null
}
function parseRoute(value, label) {
  expect(isRecord(value) && typeof value.provider === 'string' && typeof value.model === 'string', label)
}
function parseView(value) {
  expect(isRecord(value) && value.version === 1 && isCount(value.total), 'view')
  expect(Array.isArray(value.segments) && value.segments.length <= USAGE_SEGMENT_LIMIT, 'segments')
  let previousTo = -1
  for (const segment of value.segments) {
    expect(isRecord(segment), 'segment')
    parseRoute(segment, 'segment route')
    expect(isCount(segment.turn) && isCount(segment.step) && isCount(segment.attempt), 'request identity')
    expect(isCount(segment.from) && isCount(segment.to) && segment.to > segment.from, 'segment range')
    expect(isCount(segment.observedAt) && isCount(segment.seq) && segment.from >= previousTo, 'segment ordering')
    previousTo = segment.to
  }
  return value
}
function parseState(value) {
  expect(isRecord(value), 'state')
  if (value.route !== null) parseRoute(value.route, 'route')
  if (value.activeStep !== null) {
    expect(isRecord(value.activeStep) && isCount(value.activeStep.turn) && isCount(value.activeStep.step), 'active step')
  }
  expect(isCount(value.attemptIndex), 'attempt index')
  if (value.last !== null) {
    expect(isRecord(value.last) && isCount(value.last.turn) && isCount(value.last.step) && isCount(value.last.attempt), 'last request')
    expect(isCount(value.last.from) && isCount(value.last.tokens), 'last range')
  }
  parseView(value.view)
  return value
}

const stateSchema = { parse: parseState }
const viewSchema = { parse: parseView }

/** Mirrors tokenUsage's settlement/retry coordinates, with attribution in the same publication. */
export const usageProjectionDefinition = {
  key: USAGE_PROJECTION_KEY,
  stateVersion: 1,
  stateSchema,
  init: () => ({ route: null, activeStep: null, attemptIndex: 0, last: null, view: { version: 1, total: 0, segments: [] } }),
  apply(state, event) {
    if (event.type === 'step/start') {
      const activeStep = { turn: event.data.turn, step: event.data.step }
      if (state.activeStep?.turn === activeStep.turn && state.activeStep?.step === activeStep.step) return state
      return { ...state, activeStep, attemptIndex: 0, last: null }
    }
    if (event.type === 'request/header') {
      const next = routeOf(event.data.header?.config)
      return state.route?.provider === next.provider && state.route?.model === next.model ? state : { ...state, route: next }
    }
    if (event.type === 'llm/retry-started') {
      if (state.activeStep?.turn !== event.data.turn || state.activeStep?.step !== event.data.step) return state
      return { ...state, last: null, attemptIndex: state.attemptIndex + 1 }
    }
    if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return state
    const tokens = tokensOf(usageOf(event))
    if (tokens === null) return state
    const { turn, step } = event.data
    if (!isCount(turn) || !isCount(step)) return state
    const active = state.activeStep?.turn === turn && state.activeStep?.step === step
    const attempt = active ? state.attemptIndex : 0
    const same = state.last?.turn === turn && state.last.step === step && state.last.attempt === attempt
    const from = same ? state.last.from : state.view.total
    const total = from + tokens
    if (!Number.isSafeInteger(total) || total < 0) return state
    const source = event.type === 'assistant/message' ? event.data.message?.source : null
    const model = source ? routeOf(source) : state.route || routeOf(null)
    const previous = state.view.segments.at(-1)
    if (same && state.last.tokens === tokens && (tokens === 0 || previous?.from === from && previous?.to === total && previous.provider === model.provider && previous.model === model.model && previous.observedAt === event.time && previous.seq === event.seq)) return state
    const segments = same ? state.view.segments.filter(item => item.requestKey !== `${turn}:${step}:${attempt}`) : state.view.segments.slice()
    if (tokens > 0) segments.push({ from, to: total, ...model, turn, step, attempt, requestKey: `${turn}:${step}:${attempt}`, observedAt: isCount(event.time) ? event.time : 0, seq: isCount(event.seq) ? event.seq : 0 })
    return {
      ...state,
      last: { turn, step, attempt, from, tokens },
      view: { version: 1, total, segments: segments.sort((left, right) => left.from - right.from || left.to - right.to).slice(-USAGE_SEGMENT_LIMIT) },
    }
  },
  wire: { viewSchema, view: state => state.view },
}
