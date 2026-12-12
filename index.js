import z from '@deepseek-ai/schemastery'
import { usageProjectionDefinition } from './usage-projection.js'

export const inject = ['sessionProjections']

const initialState = JSON.stringify({
  version: 5,
  character: { name: '青竹', gender: 'male', avatar: '', updatedAt: 0 },
  legacyEarnedBySession: {},
  usageRangesBySession: {},
  usageFloorBySession: {},
  usageLedgerBySession: {},
  earnedBySession: {},
})

export const Config = z.object({
  // The profile Settings Remote writes this volatile field without restarting the plugin.
  stateJson: z.string().default(initialState).volatile(),
})

/** Host half: keeps the internal JSON field out of the generated Settings page. */
export async function apply(ctx) {
  await ctx.sessionProjections.register(usageProjectionDefinition)
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
