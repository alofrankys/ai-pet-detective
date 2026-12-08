import { fileURLToPath } from 'node:url'

const cohort = process.env.HOLDOUT_COHORT || 'first'
if (!['first', 'wave2'].includes(cohort)) throw new Error('Expected HOLDOUT_COHORT=first or wave2')
export const dataset = fileURLToPath(new URL(cohort === 'first' ? './' : './wave2/', import.meta.url))
export const request = new URL('./request.json', import.meta.url)
export const work = fileURLToPath(new URL(
  cohort === 'first' ? '../../../data/reports/single-frame-holdout/' : '../../../data/reports/single-frame-holdout-wave2/',
  import.meta.url
))
