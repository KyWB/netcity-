// Validation engine — runs each objective's programmatic check against a
// topology. Pure: it reads the objectives and topology and returns results,
// with no side effects and no store access.

import type { Objective, ObjectiveResult } from '../types/lesson'
import type { Topology } from '../types/topology'

export function runValidation(
  objectives: Objective[],
  topology: Topology,
): ObjectiveResult[] {
  return objectives.map((objective) => objective.validate(topology))
}
