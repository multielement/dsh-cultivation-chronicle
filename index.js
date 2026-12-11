import z from '@deepseek-ai/schemastery'

const initialState = JSON.stringify({
  version: 4,
  character: { name: '青竹', gender: 'male', avatar: '', updatedAt: 0 },
  legacyEarnedBySession: {},
  usageRangesBySession: {},
  usageFloorBySession: {},
  earnedBySession: {},
})

export const Config = z.object({
  // The profile Settings Remote writes this volatile field without restarting the plugin.
  stateJson: z.string().default(initialState).volatile(),
})

/** Host half: keeps the internal JSON field out of the generated Settings page. */
export function apply(ctx) {
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
