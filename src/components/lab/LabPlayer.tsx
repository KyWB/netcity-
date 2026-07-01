import { useEffect, useRef } from 'react'
import type { Lab } from '../../types/lesson'
import { LabLayout } from './LabLayout'
import { MissionPanel } from './MissionPanel'
import { TopologyCanvas } from './TopologyCanvas'
import { ConsolePanel } from './ConsolePanel'
import { useLabStore } from '../../store/labStore'
import { runValidation } from '../../lib/validation'

interface LabPlayerProps {
  lab: Lab
  onComplete?: () => void
  onExit?: () => void
}

// Composes the full lab: mission + interactive canvas + console. Re-runs
// validation whenever the topology changes and writes the results back to the
// store, so the mission checklist stays live.
export function LabPlayer({ lab, onComplete, onExit }: LabPlayerProps) {
  const topology = useLabStore((s) => s.topology)
  const results = useLabStore((s) => s.objectiveResults)
  const hasEdited = useLabStore((s) => s.hasEdited)
  const setObjectiveResults = useLabStore((s) => s.setObjectiveResults)
  const resetTopology = useLabStore((s) => s.resetTopology)

  // Hold objectives in the neutral state until the learner makes their first
  // edit — arriving to an all-red checklist reads as failure before they start.
  useEffect(() => {
    if (!topology || !hasEdited) return
    setObjectiveResults(runValidation(lab.objectives, topology))
  }, [topology, hasEdited, lab, setObjectiveResults])

  const complete =
    results.length === lab.objectives.length && results.every((r) => r?.passed)

  // Notify the parent once, when the lab first reaches completion.
  const notified = useRef(false)
  useEffect(() => {
    if (complete && !notified.current) {
      notified.current = true
      onComplete?.()
    }
  }, [complete, onComplete])

  return (
    <LabLayout
      lab={lab}
      onExit={onExit}
      left={
        <MissionPanel
          scenario={lab.scenario}
          objectives={lab.objectives}
          results={results}
          hints={lab.hints.map((h) => h.text)}
          onReset={resetTopology}
        />
      }
      center={
        <div className="flex h-full flex-col">
          {complete && (
            <div className="bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white">
              Lab complete — all objectives passed.
            </div>
          )}
          <div className="min-h-0 flex-1">
            <TopologyCanvas lab={lab} />
          </div>
        </div>
      }
      right={<ConsolePanel />}
    />
  )
}
