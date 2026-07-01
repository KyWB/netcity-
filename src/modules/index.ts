// Module registry — the list every module joins so the home screen and router
// can enumerate them. Add a module's exported `<name>Module` here.

import type { Module } from '../types/lesson'
import { subnettingModule } from './subnetting'

export const modules: Module[] = [subnettingModule]

export function findModule(id: string): Module | undefined {
  return modules.find((m) => m.id === id)
}
