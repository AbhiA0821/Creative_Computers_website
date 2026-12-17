import React from 'react';

interface QuestionTextBlockProps {
  text: string;
  compact?: boolean;
  className?: string;
}

/**
 * Renders multi-line code snippets inside a question cleanly as a formatted <pre><code> block.
 * Supports questions with "\n" separating the prompt sentence and code lines (e.g. Q14–Q16).
 */
export const QuestionTextBlock: React.FC<QuestionTextBlockProps> = ({
  text,
  compact = false,
  className = '',
}) => {
  const lines = text.split('\n');
  if (lines.length <= 1) {
    return <span className={className}>{text}</span>;
  }

  const promptLine = lines[0];
  const codeLines = lines.slice(1).join('\n').trimEnd();

  return (
    <div className={`space-y-2.5 ${className}`}>
      <p className="font-medium leading-relaxed">{promptLine}</p>
      <pre
        className={`rounded-xl bg-[#061230] text-[#E6F1FF] border border-[#29B6FF]/30 font-mono overflow-x-auto leading-relaxed ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
        }`}
      >
        <code>{codeLines}</code>
      </pre>
    </div>
  );
};
