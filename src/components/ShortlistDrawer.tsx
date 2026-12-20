import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Bookmark, Scale, CalendarPlus, Trash2, StickyNote } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { GAME_MAP } from '../data/games';

interface ShortlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenCompare: () => void;
  onInvite: (playerId: string) => void;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  open,
  onClose,
  onOpenCompare,
  onInvite,
}) => {
  const {
    state,
    toggleShortlist,
    setScoutNote,
    compareIds,
    toggleCompare,
    clearCompare,
  } = useApp();

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const shortlisted = state.players.filter((p) => state.shortlistedIds.includes(p.id));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scout Shortlist"
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-semibold text-text-primary">
              Shortlist ({shortlisted.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-elevated"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Compare action bar */}
        <div className="px-5 py-3 border-b border-border bg-bg/60 flex items-center justify-between gap-2">
          <div className="text-xs text-text-secondary">
            <span className="font-mono-num text-accent font-semibold">{compareIds.length}/3</span>{' '}
            selected to compare
          </div>
          <div className="flex items-center gap-2">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-text-muted hover:text-text-primary"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={() => {
                onClose();
                onOpenCompare();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-bg text-xs font-semibold transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              Compare ({compareIds.length})
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {shortlisted.length === 0 ? (
            <div className="py-16 text-center">
              <Bookmark className="w-8 h-8 text-text-muted mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium text-text-primary">No players shortlisted yet</p>
              <p className="text-xs text-text-secondary mt-1">
                Bookmark players in Discover to track notes and compare candidates side-by-side.
              </p>
            </div>
          ) : (
            shortlisted.map((player) => {
              const game = GAME_MAP[player.primaryGameId];
              const isCompared = compareIds.includes(player.id);
              const note = state.scoutNotes[player.id] ?? '';

              return (
                <div
                  key={player.id}
                  className="bg-bg border border-border rounded-lg p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(player.id)}
                        aria-label={`Select ${player.handle} to compare`}
                        className="rounded border-border bg-surface text-accent focus:ring-accent accent-[#B794F6] cursor-pointer"
                      />
                      <Avatar
                        name={player.displayName}
                        handle={player.handle}
                        color={player.avatarColor}
                        imageUrl={player.customAvatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/players/${player.handle}`}
                          onClick={onClose}
                          className="text-xs font-semibold text-text-primary hover:text-accent truncate block"
                        >
                          {player.handle}{' '}
                          <span className="text-text-muted font-normal">
                            · {player.displayName}
                          </span>
                        </Link>
                        <p className="text-[11px] text-text-secondary font-mono-num truncate">
                          {game?.abbr} · {player.primaryRole} · {player.stats.winrate}% WR
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInvite(player.id);
                        }}
                        title="Invite to Tryout"
                        aria-label={`Invite ${player.handle} to tryout`}
                        className="p-1.5 rounded hover:bg-elevated text-accent transition-colors"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleShortlist(player.id)}
                        title="Remove from shortlist"
                        aria-label={`Remove ${player.handle} from shortlist`}
                        className="p-1.5 rounded hover:bg-elevated text-text-muted hover:text-status-declined transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-text-muted mb-1">
                      <StickyNote className="w-3 h-3" />
                      Private Scout Note
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setScoutNote(player.id, e.target.value)}
                      placeholder="Add trial feedback, comms notes, salary expectations..."
                      className="w-full px-2.5 py-1.5 rounded-md bg-surface border border-border focus:border-accent text-xs text-text-primary placeholder:text-text-muted resize-none"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
