// Lab store — holds the learner's live, mutable topology (a copy of the lab's
// initial state) and the current objective results. State only; no validation
// logic lives here.

import { create } from 'zustand'
import type { Lab, ObjectiveResult } from '../types/lesson'
import type { NetworkInterface, Topology } from '../types/topology'

interface LabStoreState {
  labId: string | null
  // The working topology the learner edits. Null until a lab is initialized.
  topology: Topology | null
  // A pristine copy kept aside so resetTopology can restore it.
  initialTopology: Topology | null
  // One slot per objective; null = not yet checked (unchecked/grey).
  objectiveResults: (ObjectiveResult | null)[]
  // False until the learner edits an interface. Lets the UI hold objectives in
  // the neutral/unchecked state on load instead of showing everything failed.
  hasEdited: boolean

  initialize: (lab: Lab) => void
  updateInterface: (
    nodeId: string,
    interfaceId: string,
    patch: Partial<NetworkInterface>,
  ) => void
  // Replace the current objective results. Validation is computed elsewhere;
  // the store only holds the outcome.
  setObjectiveResults: (results: ObjectiveResult[]) => void
  resetTopology: () => void
}

export const useLabStore = create<LabStoreState>((set) => ({
  labId: null,
  topology: null,
  initialTopology: null,
  objectiveResults: [],
  hasEdited: false,

  // Seed the working and pristine copies from the lab's initial topology.
  // structuredClone keeps the store fully decoupled from the Lab data object.
  initialize: (lab) =>
    set({
      labId: lab.id,
      topology: structuredClone(lab.topology),
      initialTopology: structuredClone(lab.topology),
      objectiveResults: lab.objectives.map(() => null),
      hasEdited: false,
    }),

  updateInterface: (nodeId, interfaceId, patch) =>
    set((state) => {
      if (!state.topology) return {}
      return {
        hasEdited: true,
        topology: {
          ...state.topology,
          nodes: state.topology.nodes.map((node) =>
            node.id !== nodeId
              ? node
              : {
                  ...node,
                  interfaces: node.interfaces.map((iface) =>
                    iface.id !== interfaceId ? iface : { ...iface, ...patch },
                  ),
                },
          ),
        },
      }
    }),

  setObjectiveResults: (results) => set({ objectiveResults: results }),

  resetTopology: () =>
    set((state) => ({
      topology: state.initialTopology
        ? structuredClone(state.initialTopology)
        : null,
      objectiveResults: state.objectiveResults.map(() => null),
      hasEdited: false,
    })),
}))
