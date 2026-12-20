import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  Film,
  Calendar,
  Play,
} from 'lucide-react';
import { HighlightClip } from '../types';
import { GAME_MAP } from '../data/games';
import { parseEmbedUrl } from '../services/mockApi';

interface VideoModalProps {
  clips: HighlightClip[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  getPlayerHandle?: (playerId: string) => string | undefined;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  clips,
  activeIndex,
  onClose,
  onChangeIndex,
  getPlayerHandle,
}) => {
  const clip = clips[activeIndex];

  useEffect(() => {
    if (!clip) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && clips.length > 1) {
        onChangeIndex((activeIndex + 1) % clips.length);
      }
      if (e.key === 'ArrowLeft' && clips.length > 1) {
        onChangeIndex((activeIndex - 1 + clips.length) % clips.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clip, clips.length, activeIndex, onClose, onChangeIndex]);

  if (!clip) return null;

  const game = GAME_MAP[clip.gameId];
  const parsed = clip.sourceType === 'embed' ? parseEmbedUrl(clip.url) : null;
  const playerHandle = getPlayerHandle?.(clip.playerId);
  const hue = clip.accentHue || game?.accentColor || '#B794F6';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={clip.title}
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl bg-surface border border-border rounded-xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="px-2 py-0.5 rounded text-[11px] font-mono-num font-semibold border shrink-0"
              style={{
                backgroundColor: `${hue}1E`,
                borderColor: `${hue}4A`,
              }}
            >
              {game?.abbr ?? clip.gameId}
            </span>
            <span className="px-2 py-0.5 rounded bg-elevated border border-border text-[11px] text-text-secondary shrink-0">
              {clip.tag}
            </span>
            <h2 className="text-sm font-semibold text-text-primary truncate">{clip.title}</h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {clips.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex - 1 + clips.length) % clips.length)}
                  aria-label="Previous clip"
                  className="p-1.5 rounded-md border border-border hover:border-border-hover hover:bg-elevated text-text-secondary hover:text-text-primary transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono-num text-text-muted px-1">
                  {activeIndex + 1}/{clips.length}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % clips.length)}
                  aria-label="Next clip"
                  className="p-1.5 rounded-md border border-border hover:border-border-hover hover:bg-elevated text-text-secondary hover:text-text-primary transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video modal"
              className="ml-1 p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-elevated transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 16:9 Media Stage */}
        <div className="relative aspect-video w-full bg-bg border-b border-border overflow-hidden">
          {clip.sourceType === 'local' ? (
            <video
              key={clip.id}
              src={clip.url}
              controls
              autoPlay
              className="w-full h-full object-contain bg-black"
            />
          ) : parsed?.embedUrl ? (
            <iframe
              key={clip.id}
              src={parsed.embedUrl}
              title={clip.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            /* Clean stylized fallback card for Medal.tv or generic links */
            <div
              className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative"
              style={{
                background: `radial-gradient(circle at 50% 30%, ${hue}22 0%, transparent 60%), #0B0B0F`,
              }}
            >
              <div className="w-14 h-14 rounded-full bg-elevated border border-border-hover flex items-center justify-center mb-4">
                <Play className="w-6 h-6 text-accent fill-current ml-0.5" />
              </div>
              <p className="text-xs font-mono-num uppercase tracking-wider text-accent mb-1">
                {parsed?.label ?? 'External Clip Preview'}
              </p>
              <h3 className="text-base font-semibold text-text-primary max-w-lg">
                {clip.title}
              </h3>
              <p className="text-xs text-text-secondary max-w-md mt-2 leading-relaxed">
                {clip.description}
              </p>
              <div className="mt-5 flex items-center gap-3">
                <a
                  href={clip.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-bg text-xs font-semibold hover:bg-accent-hover transition-colors"
                >
                  Open Source Clip
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-xs font-mono-num text-text-muted">
                  Duration {clip.duration}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer metadata */}
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-y-auto">
          <div className="min-w-0">
            <p className="text-[13px] text-text-secondary leading-relaxed">{clip.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
              {playerHandle && (
                <Link
                  to={`/players/${playerHandle}`}
                  onClick={onClose}
                  className="text-accent hover:text-accent-hover font-medium"
                >
                  @{playerHandle}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Eye className="w-3.5 h-3.5" />
                {clip.views.toLocaleString()} views
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Calendar className="w-3.5 h-3.5" />
                {clip.createdAt}
              </span>
              {clip.sourceType === 'local' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-accent/10 border border-accent/30 text-accent text-[11px]">
                  <Film className="w-3 h-3" />
                  Local demo preview (session-only blob)
                </span>
              )}
            </div>
          </div>

          {clip.sourceType === 'embed' && (
            <a
              href={clip.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              Source URL
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
