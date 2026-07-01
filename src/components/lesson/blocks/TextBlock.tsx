import type { TextBlock as TextBlockContent } from '../../../types/lesson'

interface TextBlockProps {
  block: TextBlockContent
}

// Prose-only block: an optional heading and a short paragraph of body text.
export function TextBlock({ block }: TextBlockProps) {
  return (
    <div className="mx-auto max-w-2xl">
      {block.heading && (
        <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">
          {block.heading}
        </h2>
      )}
      <p className="text-lg leading-relaxed text-slate-700">{block.body}</p>
    </div>
  )
}
