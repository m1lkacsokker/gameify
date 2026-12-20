import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, CalendarPlus, X } from 'lucide-react';
import { Modal } from './Modal';
import { Avatar } from './Avatar';
import { PlayerProfile } from '../types';
import { GAME_MAP } from '../data/games';

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
  players: PlayerProfile[];
  onRemovePlayer: (playerId: string) => void;
  onInvite: (playerId: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  onClose,
  players,
  onRemovePlayer,
  onInvite,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compare Shortlisted Players"
      subtitle={`Side-by-side scouting breakdown (${players.length} of 3 max)`}
      maxWidthClass="max-w-5xl"
    >
      {players.length === 0 ? (
        <div className="py-10 text-center text-sm text-text-secondary">
          Select up to 3 players from your Shortlist or Discover grid to compare.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div
            className="grid gap-4 min-w-[640px]"
            style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}
          >
            {players.map((p) => {
              const game = GAME_MAP[p.primaryGameId];
              const topSkills = Object.entries(p.endorsements)
                .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                .slice(0, 3);

              return (
                <div
                  key={p.id}
                  className="bg-bg border border-border rounded-lg p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={p.displayName}
                          handle={p.handle}
                          color={p.avatarColor}
                          imageUrl={p.customAvatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/players/${p.handle}`}
                            onClick={onClose}
                            className="text-sm font-semibold text-text-primary hover:text-accent truncate block"
                          >
                            {p.handle}
                          </Link>
                          <p className="text-xs text-text-secondary truncate">{p.displayName}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemovePlayer(p.id)}
                        aria-label={`Remove ${p.handle} from comparison`}
                        className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-elevated"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 space-y-2.5 text-xs">
                      <Row label="Title" value={game?.abbr ?? p.primaryGameId} mono />
                      <Row label="Role" value={p.primaryRole} />
                      <Row label="Current Rank" value={p.stats.currentRank} mono />
                      <Row label="Peak Rank" value={p.stats.peakRank} mono />
                      <Row label="Performance" value={p.stats.kdaLabel} mono accent />
                      <Row label="Winrate" value={`${p.stats.winrate}%`} mono />
                      <Row label="Matches" value={p.stats.matchesPlayed.toLocaleString()} mono />
                      <Row
                        label="API Verified"
                        value={
                          p.verifiedApi ? (
                            <span className="inline-flex items-center gap-1 text-status-verified">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {p.apiSource}
                            </span>
                          ) : (
                            <span className="text-text-muted">Pending</span>
                          )
                        }
                      />
                      <Row label="Region" value={`${p.region} · ${p.countryCode}`} />
                      <Row label="Languages" value={p.languages.join(', ')} />
                      <Row label="Status" value={p.availability} />
                    </div>

                    <div className="mt-4 pt-3 border-t border-border">
                      <p className="text-[11px] uppercase tracking-wider text-text-muted mb-2">
                        Top Endorsements
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topSkills.map(([skill, count]) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded bg-surface border border-border text-[11px] text-text-secondary"
                          >
                            {skill} · <span className="font-mono-num text-accent">{count}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-border flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInvite(p.id);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      Invite
                    </button>
                    <Link
                      to={`/cv/${p.handle}`}
                      onClick={onClose}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      CV
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
};

const Row: React.FC<{
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  accent?: boolean;
}> = ({ label, value, mono, accent }) => (
  <div className="flex items-center justify-between gap-2 py-1 border-b border-border/50 last:border-b-0">
    <span className="text-text-muted shrink-0">{label}</span>
    <span
      className={`text-right truncate ${mono ? 'font-mono-num' : ''} ${
        accent ? 'text-accent font-semibold' : 'text-text-primary'
      }`}
    >
      {value}
    </span>
  </div>
);
