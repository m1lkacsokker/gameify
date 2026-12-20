import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  User,
  Users,
  Shield,
  Sparkles,
  FileText,
  Calendar,
  Gamepad2,
} from 'lucide-react';
import { GAMES } from '../data/games';
import { useApp } from '../context/AppContext';
import { PlayerCard } from '../components/PlayerCard';
import { HighlightCard } from '../components/HighlightCard';
import { VideoModal } from '../components/VideoModal';
import { TryoutInviteModal } from '../components/TryoutInviteModal';
import { GameIfyLogo } from '../components/GameIfyLogo';
import { DemoRole } from '../types';

export const LandingPage: React.FC = () => {
  const { state, setRole, incrementClipViews } = useApp();
  const navigate = useNavigate();
  const [activeClipIndex, setActiveClipIndex] = useState<number | null>(null);
  const [invitePlayerId, setInvitePlayerId] = useState<string | null>(null);

  const featuredPlayers = state.players.slice(0, 4);
  const recentClips = state.clips.slice(0, 4);

  const verifiedCount = state.players.filter((p) => p.verifiedApi).length;
  const activeTryoutsCount = state.tryouts.filter((t) => t.status !== 'Declined').length;

  const handleQuickRole = (role: DemoRole, destination: string) => {
    setRole(role);
    navigate(destination);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        {/* Subtle radial lavender atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[760px] h-[420px] rounded-full opacity-20 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(183,148,246,0.55) 0%, rgba(183,148,246,0.08) 55%, transparent 75%)',
          }}
        />

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 pt-16 pb-16 sm:pt-24 sm:pb-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-xs text-accent font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Structured Esports Scouting · 20 Competitive Titles</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-text-primary leading-[1.1]">
              Stop getting buried in feeds.{' '}
              <span className="text-accent">Get scouted for your skill.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-text-secondary max-w-2xl leading-relaxed">
              GameIfy replaces scattered TikTok clips and Discord posts with verified API stats,
              shareable Esports CVs, and direct team tryout scheduling.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-sm font-semibold transition-colors duration-150"
              >
                Explore Players
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => handleQuickRole('player', '/dashboard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-border-hover hover:border-accent/60 bg-surface hover:bg-elevated text-text-primary text-sm font-medium transition-colors duration-150"
              >
                Enter as Player
              </button>
              <Link
                to="/cv/m1lka"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-accent" />
                Preview Sample Esports CV
              </Link>
            </div>
          </div>

          {/* Quick Role Selector Cards */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => handleQuickRole('player', '/players/m1lka')}
              className="group text-left p-4 rounded-lg bg-surface border border-border hover:border-border-hover transition-all duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary">
                  <User className="w-4 h-4 text-accent" />
                  Player Perspective
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent transition-colors" />
              </div>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Manage your verified Esports CV, sync external stats, upload highlight reels, and
                accept team tryouts.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickRole('scout', '/discover')}
              className="group text-left p-4 rounded-lg bg-surface border border-border hover:border-border-hover transition-all duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary">
                  <Users className="w-4 h-4 text-accent" />
                  Scout / Team Perspective
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent transition-colors" />
              </div>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Filter across 20 games by role, rank, comms, and winrate. Shortlist candidates,
                compare side-by-side, and book scrims.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickRole('admin', '/dashboard')}
              className="group text-left p-4 rounded-lg bg-surface border border-border hover:border-border-hover transition-all duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary">
                  <Shield className="w-4 h-4 text-accent" />
                  Admin Moderation View
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent transition-colors" />
              </div>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Review API verification requests, inspect flagged highlight reports, and monitor
                game distribution metrics.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Platform Stats Strip */}
      <section className="border-b border-border bg-surface/60">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <StatStripItem
            label="Active Talent Profiles"
            value={`${(14200 + state.players.length).toLocaleString()}`}
            sub={`${state.players.length} loaded in live demo`}
            icon={<Users className="w-4 h-4 text-accent" />}
          />
          <StatStripItem
            label="Supported Competitive Titles"
            value="20"
            sub="Dynamic roles & rank ladders"
            icon={<Gamepad2 className="w-4 h-4 text-accent" />}
          />
          <StatStripItem
            label="Verified API Accounts"
            value={`${Math.round((verifiedCount / state.players.length) * 100)}%`}
            sub={`${verifiedCount}/${state.players.length} verified in pool`}
            icon={<CheckCircle2 className="w-4 h-4 text-status-verified" />}
          />
          <StatStripItem
            label="Tryouts Scheduled"
            value={`${(3840 + activeTryoutsCount).toLocaleString()}`}
            sub={`${activeTryoutsCount} active in your calendar`}
            icon={<Calendar className="w-4 h-4 text-accent" />}
          />
        </div>
      </section>

      {/* Featured Rising Talent */}
      <section className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
              Scout Spotlight
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-text-primary mt-1">
              Featured Rising Talent
            </h2>
          </div>
          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-accent transition-colors"
          >
            Browse full database
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredPlayers.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onInvite={(id) => setInvitePlayerId(id)}
            />
          ))}
        </div>
      </section>

      {/* Recent Highlight Clips */}
      <section className="border-t border-border bg-surface/35">
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
                Verified Film Room
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold text-text-primary mt-1">
                Recent Highlight Clips
              </h2>
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-accent transition-colors"
            >
              Explore players &amp; reels
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentClips.map((clip, idx) => {
              const owner = state.players.find((p) => p.id === clip.playerId);
              return (
                <HighlightCard
                  key={clip.id}
                  clip={clip}
                  playerHandle={owner?.handle}
                  onOpen={() => {
                    incrementClipViews(clip.id);
                    setActiveClipIndex(idx);
                  }}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported 20 Competitive Titles Grid */}
      <section className="border-t border-border">
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
                20 Supported Esports Titles
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold text-text-primary mt-1">
                Click any title to scout by game
              </h2>
            </div>
            <p className="text-xs text-text-secondary">
              Each game loads its own competitive roles, rank ladder, and API verification source.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {GAMES.map((game) => {
              const count = state.players.filter(
                (p) => p.primaryGameId === game.id || p.secondaryGameIds.includes(game.id)
              ).length;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => navigate(`/discover?game=${game.id}`)}
                  className="group text-left p-3 rounded-lg bg-surface border border-border hover:border-border-hover hover:bg-elevated transition-all duration-150 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: game.accentColor }}
                      />
                      <span className="text-xs font-semibold text-text-primary group-hover:text-accent-hover truncate">
                        {game.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-1 truncate">
                      {game.category} · {game.apiSource}
                    </p>
                  </div>
                  <span className="font-mono-num text-[11px] text-text-muted group-hover:text-accent shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="mt-auto border-t border-border bg-surface/50">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <GameIfyLogo size="sm" />
            <span className="text-xs text-text-muted">
              Esports Scout &amp; Recruitment Network · Interactive Frontend Prototype
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
            <Link to="/discover" className="hover:text-text-primary transition-colors">
              Discover
            </Link>
            <Link to="/teams/aurora-academy" className="hover:text-text-primary transition-colors">
              Aurora Academy
            </Link>
            <Link to="/messages" className="hover:text-text-primary transition-colors">
              Messages
            </Link>
            <Link to="/calendar" className="hover:text-text-primary transition-colors">
              Calendar
            </Link>
            <Link to="/settings" className="hover:text-text-primary transition-colors">
              Settings
            </Link>
          </div>
        </div>
      </footer>

      {activeClipIndex !== null && (
        <VideoModal
          clips={recentClips}
          activeIndex={activeClipIndex}
          onClose={() => setActiveClipIndex(null)}
          onChangeIndex={(next) => {
            setActiveClipIndex(next);
            incrementClipViews(recentClips[next].id);
          }}
          getPlayerHandle={(pid) => state.players.find((p) => p.id === pid)?.handle}
        />
      )}

      <TryoutInviteModal
        open={Boolean(invitePlayerId)}
        onClose={() => setInvitePlayerId(null)}
        defaultPlayerId={invitePlayerId ?? undefined}
      />
    </div>
  );
};

const StatStripItem: React.FC<{
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}> = ({ label, value, sub, icon }) => (
  <div className="flex items-start gap-3">
    <div className="p-2 rounded-md bg-elevated border border-border shrink-0">{icon}</div>
    <div>
      <p className="text-xl font-mono-num font-bold text-text-primary leading-none">{value}</p>
      <p className="text-xs font-medium text-text-secondary mt-1.5">{label}</p>
      <p className="text-[11px] text-text-muted mt-0.5">{sub}</p>
    </div>
  </div>
);
