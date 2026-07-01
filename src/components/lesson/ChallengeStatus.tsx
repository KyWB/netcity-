interface ChallengeStatusProps {
  hint: string
  solved: boolean
}

// Small goal banner shared by the interactive lesson widgets. Neutral while the
// goal is unmet, green once solved.
export function ChallengeStatus({ hint, solved }: ChallengeStatusProps) {
  return (
    <div
      className={`mt-4 flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${
        solved
          ? 'bg-emerald-50 text-emerald-800'
          : 'bg-amber-50 text-amber-800'
      }`}
      role="status"
    >
      <span aria-hidden="true">{solved ? '✓' : '🎯'}</span>
      <span>
        <span className="font-semibold">{solved ? 'Solved. ' : 'Goal: '}</span>
        {hint}
      </span>
    </div>
  )
}
