import React from 'react';
import { Play, Eye, Film, Link2 } from 'lucide-react';
import { HighlightClip } from '../types';
import { GAME_MAP } from '../data/games';

interface HighlightCardProps {
  clip: HighlightClip;
  playerHandle?: string;
  onOpen: (clip: HighlightClip) => void;
}

export const HighlightCard: React.FC<HighlightCardProps> = ({
  clip,
  playerHandle,
  onOpen,
}) => {
  const game = GAME_MAP[clip.gameId];
  const hue = clip.accentHue || game?.accentColor || '#B794F6';

  return (
    <button
      type="button"
      onClick={() => onOpen(clip)}
      className="group text-left w-full bg-surface border border-border hover:border-border-hover rounded-lg overflow-hidden transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none"
    >
      {/* 16:9 Stylized Preview Thumbnail */}
      <div
        className="relative aspect-video w-full overflow-hidden border-b border-border flex items-center justify-center"
        style={{
          background: `radial-gradient(circle at 22% 20%, ${hue}26 0%, transparent 55%), linear-gradient(145deg, #161620 0%, #0E0E14 100%)`,
        }}
      >
        {/* Minimalist subtle horizontal scanlines / framing marks */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10">
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono-num font-semibold uppercase tracking-wide border"
            style={{
              backgroundColor: `${hue}1E`,
              borderColor: `${hue}4A`,
              color: '#F4F4F7',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: hue }} />
            {game?.abbr ?? clip.gameId}
          </span>
          <span className="px-2 py-0.5 rounded bg-bg/85 border border-border text-[10px] font-medium text-text-secondary">
            {clip.tag}
          </span>
        </div>

        {/* Center Play Circle */}
        <div className="relative z-10 w-11 h-11 rounded-full bg-bg/80 border border-border-hover group-hover:border-accent group-hover:bg-accent/20 flex items-center justify-center transition-all duration-150 group-hover:scale-105">
          <Play className="w-4 h-4 text-text-primary group-hover:text-accent fill-current ml-0.5" />
        </div>

        {/* Bottom metadata bar */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-mono-num text-text-secondary z-10">
          <span className="inline-flex items-center gap-1 bg-bg/80 px-1.5 py-0.5 rounded border border-border/80">
            {clip.sourceType === 'local' ? (
              <>
                <Film className="w-3 h-3 text-accent" />
                Local Preview
              </>
            ) : (
              <>
                <Link2 className="w-3 h-3 text-text-muted" />
                {clip.platform === 'youtube'
                  ? 'YouTube'
                  : clip.platform === 'twitch'
                  ? 'Twitch'
                  : clip.platform === 'medal'
                  ? 'Medal.tv'
                  : 'Embed'}
              </>
            )}
          </span>
          <span className="bg-bg/85 px-1.5 py-0.5 rounded border border-border/80 text-text-primary">
            {clip.duration}
          </span>
        </div>
      </div>

      {/* Text body */}
      <div className="p-3">
        <p className="text-[13px] font-medium text-text-primary group-hover:text-accent-hover transition-colors line-clamp-1">
          {clip.title}
        </p>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted">
          <span className="truncate">
            {playerHandle ? `@${playerHandle}` : clip.createdAt}
          </span>
          <span className="inline-flex items-center gap-1 font-mono-num shrink-0">
            <Eye className="w-3 h-3" />
            {clip.views.toLocaleString()}
          </span>
        </div>
      </div>
    </button>
  );
};
