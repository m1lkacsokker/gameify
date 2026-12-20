import React from 'react';

interface AvatarProps {
  name: string;
  handle?: string;
  color?: string;
  imageUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  square?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-20 h-20 text-xl',
};

function getInitials(name: string, handle?: string): string {
  if (handle && handle.length >= 2) {
    const clean = handle.replace(/[^a-zA-Z0-9]/g, '');
    if (clean.length >= 2) return clean.slice(0, 2).toUpperCase();
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  handle,
  color = '#B794F6',
  imageUrl,
  size = 'md',
  square = false,
  className = '',
}) => {
  const shape = square ? 'rounded-lg' : 'rounded-full';
  const initials = getInitials(name, handle);

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`${SIZE_MAP[size]} ${shape} object-cover border border-border shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      style={{
        background: `linear-gradient(135deg, ${color}2B 0%, #181822 65%, #121218 100%)`,
        borderColor: `${color}55`,
      }}
      className={`${SIZE_MAP[size]} ${shape} relative inline-flex items-center justify-center font-mono-num font-semibold tracking-tight text-text-primary border shrink-0 overflow-hidden select-none ${className}`}
    >
      {/* Subtle geometric diagonal line accent */}
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className="absolute -top-2 -right-2 w-4 h-4 rounded-full opacity-25 blur-[2px]"
      />
      <span className="relative z-10">{initials}</span>
    </div>
  );
};
