import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Copy,
  Printer,
  ArrowLeft,
  CheckCircle2,
  Globe,
  Clock,
  ExternalLink,
  Trophy,
  Award,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAME_MAP } from '../data/games';
import { GameIfyLogo } from '../components/GameIfyLogo';
import { Avatar } from '../components/Avatar';

export const EsportsCVPage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const { state, addToast } = useApp();

  const player = state.players.find(
    (p) => p.handle.toLowerCase() === (handle || '').toLowerCase()
  );

  if (!player) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-semibold text-text-primary">Esports CV not found</h1>
        <Link
          to="/discover"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent text-bg text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Discover
        </Link>
      </div>
    );
  }

  const game = GAME_MAP[player.primaryGameId];
  const clips = state.clips.filter((c) => c.playerId === player.id).slice(0, 3);
  const topSkills = Object.entries(player.endorsements)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, 4);

  const shareUrl = `${window.location.origin}${window.location.pathname}#/cv/${player.handle}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    addToast('Shareable CV link copied', shareUrl, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  // Deterministic minimalist decorative QR-style matrix based on handle
  const qrCells = Array.from({ length: 49 }, (_, i) => {
    const r = Math.floor(i / 7);
    const c = i % 7;
    const isCorner =
      (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
    if (isCorner) return true;
    const seed = (player.handle.charCodeAt(i % player.handle.length) + i * 17) % 5;
    return seed === 0 || seed === 2;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7">
      {/* Top Distraction-Free Toolbar (hidden in print) */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/players/${player.handle}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Interactive Profile
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-accent" />
            Copy Shareable Link
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Printable One-Page Esports CV Sheet */}
      <article className="cv-print-sheet bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">
        {/* Sheet Header */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-border">
          <div className="flex items-center gap-4">
            <Avatar
              name={player.displayName}
              handle={player.handle}
              color={player.avatarColor}
              imageUrl={player.customAvatarUrl}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="cv-text-primary text-2xl font-bold tracking-tight text-text-primary">
                  {player.displayName}
                </h1>
                <span className="cv-accent font-mono-num text-base font-semibold text-accent">
                  “{player.handle}”
                </span>
              </div>
              <p className="cv-text-secondary text-xs text-text-secondary mt-1">
                <strong className="cv-text-primary text-text-primary">{game?.name}</strong> ·{' '}
                {player.primaryRole}
                {player.secondaryRole ? ` / ${player.secondaryRole}` : ''} · {player.availability}
              </p>
              <div className="cv-text-muted mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-text-muted">
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {player.countryName} ({player.region})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {player.timezone}
                </span>
                <span>Languages: {player.languages.join(', ')}</span>
                <span className="inline-flex items-center gap-1 font-mono-num">
                  <MessageSquare className="w-3 h-3" />
                  Discord: {player.discordHandle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            <div className="no-print">
              <GameIfyLogo size="sm" />
            </div>
            <div className="hidden print:block">
              <GameIfyLogo size="sm" invertForPrint />
            </div>
            <span className="cv-verified inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-status-verified/10 border-status-verified/30 text-status-verified">
              <CheckCircle2 className="w-3 h-3" />
              {player.verifiedApi ? `Verified via ${player.apiSource}` : 'API Pending'}
            </span>
          </div>
        </header>

        {/* Verified API Stats Snapshot */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted">
              Verified Competitive Stats Snapshot
            </h2>
            <span className="cv-text-muted text-[11px] font-mono-num text-text-muted">
              Synced: {player.stats.lastSyncedAt}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <CvStat label="Current Rank" value={player.stats.currentRank} />
            <CvStat label="Peak Rank" value={player.stats.peakRank} />
            <CvStat label="Performance" value={player.stats.kdaLabel} highlight />
            <CvStat label="Winrate" value={`${player.stats.winrate}%`} />
            <CvStat label="Matches" value={player.stats.matchesPlayed.toLocaleString()} />
          </div>
        </section>

        {/* Summary & Playstyle */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 cv-surface p-4 rounded-lg bg-bg border border-border">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
              Competitor Summary
            </h2>
            <p className="cv-text-secondary text-xs text-text-secondary leading-relaxed">
              {player.bio}
            </p>
            <p className="cv-text-primary text-xs text-text-primary mt-2.5 leading-relaxed">
              <span className="cv-accent text-accent font-semibold">Playstyle: </span>
              {player.playstyle}
            </p>
          </div>

          <div className="cv-surface p-4 rounded-lg bg-bg border border-border">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-2">
              Top Soft-Skill Endorsements
            </h2>
            <div className="space-y-2">
              {topSkills.map(([skill, count]) => (
                <div
                  key={skill}
                  className="flex items-center justify-between text-xs py-1 border-b border-border/60 last:border-b-0"
                >
                  <span className="cv-text-primary text-text-primary font-medium">{skill}</span>
                  <span className="cv-badge px-2 py-0.5 rounded font-mono-num text-[11px] bg-accent/10 border border-accent/30 text-accent font-semibold">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Achievements & Past Teams */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="cv-surface p-4 rounded-lg bg-bg border border-border">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-2.5 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-accent" />
              Tournament Achievements
            </h2>
            {player.achievements.length === 0 ? (
              <p className="text-xs text-text-muted">No recorded tournament results.</p>
            ) : (
              <div className="space-y-2">
                {player.achievements.map((a) => (
                  <div key={a.id} className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="cv-accent font-mono-num font-bold text-accent mr-2">
                        {a.placement}
                      </span>
                      <span className="cv-text-primary text-text-primary font-medium">
                        {a.event}
                      </span>
                      <span className="cv-text-muted text-text-muted"> ({a.team})</span>
                    </div>
                    <span className="cv-text-muted font-mono-num text-[11px] text-text-muted shrink-0">
                      {a.year}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cv-surface p-4 rounded-lg bg-bg border border-border">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-2.5 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-accent" />
              Team History &amp; Practice Window
            </h2>
            <div className="space-y-2 mb-3">
              {player.pastTeams.length === 0 ? (
                <p className="text-xs text-text-muted">Independent / Free Agent competitor</p>
              ) : (
                player.pastTeams.map((pt) => (
                  <div key={pt.id} className="flex items-center justify-between text-xs gap-2">
                    <span className="cv-text-primary text-text-primary font-medium">
                      {pt.name} <span className="cv-text-muted text-text-muted">· {pt.role}</span>
                    </span>
                    <span className="cv-text-muted font-mono-num text-[11px] text-text-muted shrink-0">
                      {pt.period}
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="pt-2.5 border-t border-border text-[11px] cv-text-secondary text-text-secondary">
              Typical Scrim Availability:{' '}
              <span className="font-mono-num cv-text-primary text-text-primary">
                Mon–Sat · {player.schedule[0]?.slots}
              </span>
            </div>
          </div>
        </section>

        {/* Featured Highlights + Shareable QR-Style Decorative Visual */}
        <section className="pt-4 border-t border-border flex flex-col sm:flex-row items-start justify-between gap-5">
          <div className="flex-1 min-w-0">
            <h2 className="cv-text-muted text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-2.5">
              Featured Highlight Links
            </h2>
            {clips.length === 0 ? (
              <p className="text-xs text-text-muted">No highlight links attached.</p>
            ) : (
              <ul className="space-y-2">
                {clips.map((c) => (
                  <li key={c.id} className="text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="cv-badge inline-block px-1.5 py-0.2 rounded bg-accent/10 border border-accent/25 text-accent text-[10px] mr-2">
                        {c.tag}
                      </span>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cv-text-primary text-text-primary hover:text-accent underline-offset-2 hover:underline inline-flex items-center gap-1"
                      >
                        <span className="truncate">{c.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                      </a>
                    </div>
                    <span className="cv-text-muted font-mono-num text-[11px] text-text-muted shrink-0">
                      {c.duration}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Minimalist Decorative QR Share Link Box */}
          <div className="cv-surface shrink-0 p-3 rounded-lg bg-bg border border-border flex items-center gap-3">
            <div
              aria-label="Shareable CV link visual"
              className="grid grid-cols-7 gap-[2px] w-14 h-14 p-1.5 rounded bg-surface border border-border"
            >
              {qrCells.map((filled, idx) => (
                <span
                  key={idx}
                  className={filled ? 'bg-accent rounded-[1px]' : 'bg-transparent'}
                />
              ))}
            </div>
            <div className="text-[10px] max-w-[140px]">
              <p className="cv-text-primary font-semibold text-text-primary uppercase tracking-wider">
                Share Link Visual
              </p>
              <p className="cv-text-muted font-mono-num text-text-muted mt-0.5 break-all">
                gameify.gg/cv/{player.handle}
              </p>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

const CvStat: React.FC<{ label: string; value: string; highlight?: boolean }> = ({
  label,
  value,
  highlight,
}) => (
  <div className="cv-surface p-3 rounded-lg bg-bg border border-border">
    <p className="cv-text-muted text-[10px] uppercase tracking-wider text-text-muted">{label}</p>
    <p
      className={`font-mono-num text-xs font-semibold mt-1 truncate ${
        highlight ? 'cv-accent text-accent' : 'cv-text-primary text-text-primary'
      }`}
    >
      {value}
    </p>
  </div>
);
