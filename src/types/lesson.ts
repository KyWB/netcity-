// Lesson, lab, and module type definitions.
//
// A Module is one complete unit of learning: an interactive lecture (a
// sequence of typed blocks) paired with a hands-on lab. Content is authored as
// typed data in the modules/ folder — these types describe the shape of that
// data, never the rendering.

import type { Topology } from './topology'

// ---------------------------------------------------------------------------
// Lecture blocks
// ---------------------------------------------------------------------------

// Every block carries a stable id so the renderer can key it and so learner
// progress can be tracked per block.
export interface BaseBlock {
  id: string
}

// Short prose — 2-4 sentences. `body` is Markdown.
export interface TextBlock extends BaseBlock {
  type: 'text'
  heading?: string
  body: string
}

// A step-through diagram the learner advances manually. Each step is a caption
// paired with a full Topology snapshot rendered on the canvas.
export interface AnimationStep {
  caption: string
  topology: Topology
}

export interface AnimationBlock extends BaseBlock {
  type: 'animation'
  title: string
  steps: AnimationStep[]
}

// An embedded challenge with immediate feedback. The `interaction` field is a
// discriminated union covering every supported interaction kind.
export interface InteractionBlock extends BaseBlock {
  type: 'interaction'
  interaction: Interaction
}

export type Interaction =
  | MultipleChoiceInteraction
  | DragValueInteraction
  | ClickDeviceInteraction

// Feedback shown immediately after the learner commits an answer.
export interface InteractionFeedback {
  correct: string
  incorrect: string
}

// "Pick the right answer" — one or more options, each with its own explanation
// surfaced when chosen.
export interface MultipleChoiceOption {
  id: string
  label: string
  correct: boolean
  explanation: string
}

export interface MultipleChoiceInteraction {
  kind: 'multiple-choice'
  prompt: string
  options: MultipleChoiceOption[]
}

// "Drag a value into the right slot" — draggable chips and target slots.
export interface DragValue {
  id: string
  label: string
}

export interface DragSlot {
  id: string
  label: string
  correctValueId: string
  explanation?: string
}

export interface DragValueInteraction {
  kind: 'drag-value'
  prompt: string
  values: DragValue[]
  slots: DragSlot[]
}

// "Click the correct device" — a topology plus the node that is the answer.
export interface ClickDeviceInteraction {
  kind: 'click-device'
  prompt: string
  topology: Topology
  correctNodeId: string
  feedback: InteractionFeedback
}

// A live tool embedded mid-lesson. `calculator` is a discriminant so more tools
// can be added later; today only the subnet calculator exists.
export interface CalculatorBlock extends BaseBlock {
  type: 'calculator'
  calculator: 'subnet'
  prompt?: string
  initialIp: string
  initialPrefix: number
}

// Content that appears progressively as the learner advances, preventing
// information front-loading.
export interface RevealItem {
  id: string
  label?: string
  body: string
}

export interface RevealBlock extends BaseBlock {
  type: 'reveal'
  title?: string
  items: RevealItem[]
}

// A single 8-bit octet the learner toggles bit-by-bit to build the binary ↔
// decimal intuition that subnetting depends on.
export interface BinaryOctetBlock extends BaseBlock {
  type: 'binary-octet'
  heading?: string
  prompt?: string
  initialValue: number // 0-255
  // Optional goal that turns the widget into active practice: the learner must
  // set the octet to `target`.
  challenge?: { target: number; hint: string }
}

// A full 32-bit address with a draggable prefix boundary. Shows how raising the
// prefix "borrows" host bits into the network part — the core bitshift idea.
export interface BitBoundaryBlock extends BaseBlock {
  type: 'bit-boundary'
  heading?: string
  prompt?: string
  ip: string
  basePrefix: number // starting network boundary (e.g. 24); bits past it are "borrowed"
  initialPrefix: number
  // Optional goal: borrow bits until the network is split into `targetSubnets`.
  challenge?: { targetSubnets: number; hint: string }
}

export type LessonBlock =
  | TextBlock
  | AnimationBlock
  | InteractionBlock
  | CalculatorBlock
  | RevealBlock
  | BinaryOctetBlock
  | BitBoundaryBlock

export interface Lesson {
  id: string
  title: string
  blocks: LessonBlock[]
}

// ---------------------------------------------------------------------------
// Lab
// ---------------------------------------------------------------------------

export type LabType = 'build' | 'troubleshoot' | 'analyze'

// The result of running one objective's programmatic check against the
// learner's current topology.
export interface ObjectiveResult {
  passed: boolean
  feedback: string
}

// A validator runs the check against the learner's live topology. This is the
// source of truth for pass/fail.
export type ObjectiveValidator = (topology: Topology) => ObjectiveResult

// Optional serializable description of what a validator checks. The validator
// function is authoritative; this descriptor exists for tooling, display, and
// possible future serialization of labs to pure data.
export type ObjectiveCheck =
  | { kind: 'interface-count'; nodeId: string; count: number }
  | { kind: 'interfaces-first-usable'; nodeId: string }
  | { kind: 'prefix-length'; nodeId: string; prefix: number }
  | { kind: 'no-overlap'; nodeId: string }
  | { kind: 'can-ping'; from: string; to: string }

export interface Objective {
  id: string
  description: string
  validate: ObjectiveValidator
  check?: ObjectiveCheck
}

export interface Hint {
  id: string
  text: string
}

export interface Lab {
  id: string
  type: LabType
  scenario: string
  // The pre-built starting state the learner is handed.
  topology: Topology
  objectives: Objective[]
  hints: Hint[]
}

// ---------------------------------------------------------------------------
// Module
// ---------------------------------------------------------------------------

export interface Module {
  id: string
  title: string
  description: string
  lesson: Lesson
  lab: Lab
}
