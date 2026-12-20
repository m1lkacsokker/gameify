import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  Clock,
  Users,
  MessageSquare,
  Briefcase,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAME_MAP } from '../data/games';
import { Avatar } from '../components/Avatar';

export const TeamProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, currentPlayer, openOrCreateThread, sendChatMessage, addToast } = useApp();

  const team = state.teams.find((t) => t.slug === slug) ?? state.teams[0];
  const game = GAME_MAP[team.primaryGameId];

  const handleApplyToRole = (roleName: string, roleGameId: string) => {
    const threadId = openOrCreateThread(currentPlayer.id, team.id);
    const g = GAME_MAP[roleGameId];
    sendChatMessage(
      threadId,
      `Hi ${team.scoutName} — applying for your open ${roleName} (${g?.abbr ?? roleGameId}) spot. Here’s my verified GameIfy profile and Esports CV (@${currentPlayer.handle}).`,
      'player'
    );
    addToast(
      `Application sent to ${team.name}`,
      `Opened DM thread with ${team.scoutName}.`,
      'success'
    );
    navigate(`/messages?thread=${threadId}`);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Top Team Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Discover Talent
        </Link>

        <div className="flex flex-wrap items-center gap-1.5">
          {state.teams.map((t) => (
            <Link
              key={t.id}
              to={`/teams/${t.slug}`}
              className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                t.id === team.id
                  ? 'bg-accent/15 border-accent/40 text-accent font-medium'
                  : 'bg-surface border-border hover:border-border-hover text-text-secondary'
              }`}
            >
              {t.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Org Header */}
      <section className="bg-surface border border-border rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <Avatar
              name={team.name}
              handle={team.abbr}
              color={team.accentColor}
              size="xl"
              square
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-text-primary">{team.name}</h1>
                <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono-num text-xs text-accent font-semibold">
                  {team.abbr}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-verified/10 border border-status-verified/30 text-status-verified text-[11px] font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified Org
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                <span className="font-medium text-text-primary">
                  {game?.name} · {team.tier}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-text-muted" />
                  {team.region}
                </span>
                <span className="font-mono-num text-text-muted">Est. {team.founded}</span>
              </div>

              <p className="mt-3 text-sm text-text-secondary max-w-3xl leading-relaxed">
                {team.overview}
              </p>

              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-bg border border-border text-xs text-text-secondary">
                <Clock className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Practice Schedule: {team.practiceSchedule}</span>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2">
            {state.role === 'player' ? (
              <button
                type="button"
                onClick={() =>
                  handleApplyToRole(
                    team.openings[0]?.role || currentPlayer.primaryRole,
                    team.openings[0]?.gameId || team.primaryGameId
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Apply / Message Scout
              </button>
            ) : (
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
              >
                Manage Openings
              </Link>
            )}
            <div className="px-3 py-2 rounded-md bg-bg border border-border text-[11px] text-text-secondary">
              Scout Lead: <strong className="text-text-primary">{team.scoutName}</strong>
              <span className="block font-mono-num text-text-muted mt-0.5">
                Discord: {team.discordHandle}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Open Roles */}
        <section className="lg:col-span-7 bg-surface border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-accent" />
              Currently Open Roles ({team.openings.length})
            </h2>
          </div>

          {team.openings.length === 0 ? (
            <p className="text-xs text-text-muted py-8 text-center">
              All roster spots are currently filled.
            </p>
          ) : (
            <div className="space-y-3">
              {team.openings.map((op) => {
                const opGame = GAME_MAP[op.gameId];
                return (
                  <div
                    key={op.id}
                    className="p-4 rounded-lg bg-bg border border-border hover:border-border-hover transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded font-mono-num text-[10px] font-semibold border"
                          style={{
                            backgroundColor: `${opGame?.accentColor ?? '#B794F6'}18`,
                            borderColor: `${opGame?.accentColor ?? '#B794F6'}44`,
                          }}
                        >
                          {opGame?.abbr ?? op.gameId}
                        </span>
                        <h3 className="text-sm font-semibold text-text-primary">
                          Looking for: {op.role}
                        </h3>
                        <span className="px-2 py-0.2 rounded bg-accent/10 border border-accent/25 text-accent text-[10px]">
                          {op.type}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                        {op.notes}
                      </p>
                      <p className="text-[11px] font-mono-num text-text-muted mt-2">
                        Min Rank: {op.minRank} · Region: {op.region} · Posted {op.postedAt}
                      </p>
                    </div>

                    {state.role === 'player' && (
                      <button
                        type="button"
                        onClick={() => handleApplyToRole(op.role, op.gameId)}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent text-xs font-semibold transition-colors"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Roster */}
        <section className="lg:col-span-5 bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Users className="w-4 h-4 text-accent" />
            Active Core Roster ({team.roster.length})
          </h2>
          <div className="space-y-2.5">
            {team.roster.map((member) => {
              const cardContent = (
                <div className="p-3 rounded-lg bg-bg border border-border hover:border-border-hover transition-colors flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={member.name}
                      handle={member.handle}
                      color={team.accentColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">
                        {member.handle}{' '}
                        <span className="text-text-muted font-normal">· {member.name}</span>
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {member.role} · <span className="font-mono-num">{member.countryCode}</span>
                      </p>
                    </div>
                  </div>
                  {member.playerHandle && (
                    <span className="text-[11px] text-accent shrink-0">Profile →</span>
                  )}
                </div>
              );

              return member.playerHandle ? (
                <Link key={member.handle} to={`/players/${member.playerHandle}`} className="block">
                  {cardContent}
                </Link>
              ) : (
                <div key={member.handle}>{cardContent}</div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
