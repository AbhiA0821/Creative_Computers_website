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
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 [.light_&]:bg-[#0B5FB5]/10 border border-[#29B6FF]/40 text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF] [.light_&]:text-[#0B5FB5] ${className}`}
    >
      <Cpu className="w-3.5 h-3.5 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
      <span>{label}</span>
    </div>
  );
};
