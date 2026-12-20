import React from 'react';

interface GameIfyLogoProps {
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  invertForPrint?: boolean;
}

export const GameIfyLogo: React.FC<GameIfyLogoProps> = ({
  iconOnly = false,
  size = 'md',
  className = '',
  invertForPrint = false,
}) => {
  const iconDimensions = size === 'sm' ? 22 : size === 'lg' ? 32 : 26;
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]';
  const primaryStroke = invertForPrint ? '#111118' : '#F4F4F7';
  const accentStroke = invertForPrint ? '#6D3FD6' : '#B794F6';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconDimensions}
        height={iconDimensions}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimalist standalone geometric G — no outer box, circle, or hexagon */}
        <path
          d="M24.2 10.6C22.4 7.7 19.3 5.8 15.8 5.8C10.1 5.8 5.5 10.4 5.5 16.1C5.5 21.8 10.1 26.4 15.8 26.4C21.1 26.4 25.4 22.5 26 17.4H16.4"
          stroke={primaryStroke}
          strokeWidth="3.1"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Integrated lavender upward-growth accent arrow notch inside the G curve */}
        <path
          d="M17.4 16.2L24.6 9M24.6 9H19.8M24.6 9V13.8"
          stroke={accentStroke}
          strokeWidth="2.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>

      {!iconOnly && (
        <span
          className={`font-bold tracking-[0.14em] uppercase leading-none ${textSize} ${
            invertForPrint ? 'text-[#111118]' : 'text-text-primary'
          }`}
        >
          GAMEIFY
        </span>
      )}
    </span>
  );
};
