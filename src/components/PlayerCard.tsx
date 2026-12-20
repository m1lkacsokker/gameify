import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Bookmark,
  FileText,
  CalendarPlus,
  Globe,
  Scale,
} from 'lucide-react';
import { PlayerProfile } from '../types';
import { GAME_MAP } from '../data/games';
import { Avatar } from './Avatar';
import { useApp } from '../context/AppContext';

interface PlayerCardProps {
  player: PlayerProfile;
  onInvite?: (playerId: string) => void;
  showCompareToggle?: boolean;
  compact?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  onInvite,
  showCompareToggle = false,
  compact = false,
}) => {
  const { state, toggleShortlist, compareIds, toggleCompare } = useApp();
  const game = GAME_MAP[player.primaryGameId];
  const isShortlisted = state.shortlistedIds.includes(player.id);
  const isCompared = compareIds.includes(player.id);
  const isScout = state.role === 'scout';

  const topEndorsement = Object.entries(player.endorsements).sort(
    (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
  )[0];

  const availabilityBadge =
    player.availability === 'LFT - Looking for Team'
      ? 'text-status-verified bg-status-verified/10 border-status-verified/25'
      : player.availability === 'Open to Offers'
      ? 'text-accent bg-accent/10 border-accent/30'
      : player.availability === 'Sub / Tryout Only'
      ? 'text-status-pending bg-status-pending/10 border-status-pending/25'
      : 'text-text-muted bg-elevated border-border';

  return (
    <div className="group bg-surface border border-border hover:border-border-hover rounded-lg p-4 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5">
      <div>
        {/* Top Row: Avatar + Identity + Bookmark */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/players/${player.handle}`} className="shrink-0">
              <Avatar
                name={player.displayName}
                handle={player.handle}
                color={player.avatarColor}
                imageUrl={player.customAvatarUrl}
                size="md"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Link
                  to={`/players/${player.handle}`}
                  className="text-sm font-semibold text-text-primary group-hover:text-accent-hover transition-colors truncate"
                >
                  {player.handle}
                </Link>
                {player.verifiedApi && (
                  <span
                    title={`Verified via ${player.apiSource} API`}
                    className="inline-flex items-center text-status-verified shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary truncate">
                {player.displayName} ·{' '}
                <span className="font-mono-num text-text-muted">{player.countryCode}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {showCompareToggle && isScout && (
              <button
                type="button"
                onClick={() => toggleCompare(player.id)}
                title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                aria-label={`Compare ${player.handle}`}
                className={`p-1.5 rounded-md border transition-colors ${
                  isCompared
                    ? 'bg-accent/15 border-accent/40 text-accent'
                    : 'border-border hover:border-border-hover text-text-muted hover:text-text-primary'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
            {isScout && (
              <button
                type="button"
                onClick={() => toggleShortlist(player.id)}
                title={isShortlisted ? 'Remove from shortlist' : 'Shortlist player'}
                aria-label={`Bookmark ${player.handle}`}
                className={`p-1.5 rounded-md border transition-colors ${
                  isShortlisted
                    ? 'bg-accent/15 border-accent/40 text-accent'
                    : 'border-border hover:border-border-hover text-text-muted hover:text-text-primary'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Game, Role & Status pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono-num font-semibold border"
            style={{
              backgroundColor: `${game?.accentColor ?? '#B794F6'}18`,
              borderColor: `${game?.accentColor ?? '#B794F6'}44`,
              color: '#F4F4F7',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: game?.accentColor ?? '#B794F6' }}
            />
            {game?.abbr ?? player.primaryGameId}
          </span>
          <span className="px-2 py-0.5 rounded bg-elevated border border-border text-[11px] text-text-secondary">
            {player.primaryRole}
          </span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${availabilityBadge}`}>
            {player.availability === 'LFT - Looking for Team' ? 'LFT' : player.availability}
          </span>
        </div>

        {/* Compact Stats Grid */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 p-2.5 rounded-md bg-bg border border-border">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted">Rank</p>
            <p className="text-[11px] font-mono-num font-medium text-text-primary truncate mt-0.5">
              {player.stats.currentRank}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted">Rating</p>
            <p className="text-xs font-mono-num font-semibold text-accent mt-0.5">
              {player.stats.kdaLabel}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted">Winrate</p>
            <p className="text-xs font-mono-num font-semibold text-text-primary mt-0.5">
              {player.stats.winrate}%
            </p>
          </div>
        </div>

        {/* Bio excerpt & Soft Skill */}
        {!compact && (
          <p className="mt-3 text-xs text-text-secondary line-clamp-2 leading-relaxed">
            {player.bio}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
          {topEndorsement ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-elevated border border-border text-text-secondary truncate">
              {topEndorsement[0]}
              <span className="font-mono-num text-accent">· {topEndorsement[1]}</span>
            </span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1 text-text-muted shrink-0">
            <Globe className="w-3 h-3" />
            {player.region} · {player.languages.slice(0, 2).join('/')}
          </span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-border flex items-center gap-2">
        <Link
          to={`/players/${player.handle}`}
          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-elevated hover:bg-border text-xs font-medium text-text-primary border border-border hover:border-border-hover transition-colors"
        >
          View Profile
        </Link>
        <Link
          to={`/cv/${player.handle}`}
          title="Open Shareable Esports CV"
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          <FileText className="w-3.5 h-3.5" />
          CV
        </Link>
        {isScout && onInvite && (
          <button
            type="button"
            onClick={() => onInvite(player.id)}
            title="Invite to Tryout"
            aria-label={`Invite ${player.handle} to tryout`}
            className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
