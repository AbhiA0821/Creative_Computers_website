import React from 'react';
import { Cpu } from 'lucide-react';

interface AiChipBadgeProps {
  label?: string;
  className?: string;
}

export const AiChipBadge: React.FC<AiChipBadgeProps> = ({
  label = 'AI-Enabled Technology',
  className = '',
}) => {
  return (
    <div
      style={{
        backgroundColor: 'var(--surface-badge-cyan-bg)',
        borderColor: 'var(--surface-badge-cyan-border)',
        color: 'var(--surface-badge-cyan-text)',
      }}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] ${className}`}
    >
      <Cpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
};
