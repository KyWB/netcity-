// Subnetting module — composes the lecture and lab into one Module.
// Every future module follows this same pattern: author lesson.ts and lab.ts,
// then export a single `<name>Module` of type Module from index.ts.

import type { Module } from '../../types/lesson'
import { subnettingLesson } from './lesson'
import { subnettingLab } from './lab'

export const subnettingModule: Module = {
  id: 'subnetting',
  title: 'Subnetting',
  description:
    'Split networks into smaller subnets, count usable hosts, and configure a ' +
    'router so every subnet has a working gateway.',
  lesson: subnettingLesson,
  lab: subnettingLab,
}
