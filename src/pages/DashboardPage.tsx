import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  RefreshCw,
  Upload,
  Eye,
  MessageSquare,
  Calendar,
  Bookmark,
  Plus,
  Check,
  X,
  Shield,
  Flag,
  CheckCircle2,
  Users,
  Trash2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { GAMES, GAME_MAP, REGIONS } from '../data/games';
import { Region } from '../types';
import { Avatar } from '../components/Avatar';
import { AddClipModal } from '../components/AddClipModal';
import { Modal } from '../components/Modal';

export const DashboardPage: React.FC = () => {
  const {
    state,
    currentPlayer,
    currentTeam,
    syncPlayerStats,
    updateTryoutStatus,
    postRoleOpening,
    removeRoleOpening,
    resolveVerification,
    resolveFlaggedClip,
  } = useApp();

  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const [addClipOpen, setAddClipOpen] = useState(false);
  const [postOpeningOpen, setPostOpeningOpen] = useState(false);

  // Post opening form state
  const [opGameId, setOpGameId] = useState(currentTeam.primaryGameId);
  const [opRole, setOpRole] = useState(GAME_MAP[currentTeam.primaryGameId]?.roles[0] || '');
  const [opMinRank, setOpMinRank] = useState(GAME_MAP[currentTeam.primaryGameId]?.ranks[2] || '');
  const [opRegion, setOpRegion] = useState<Region>(currentTeam.region);
  const [opType, setOpType] = useState<'Starter' | 'Academy' | 'Substitute'>('Starter');
  const [opNotes, setOpNotes] = useState('');

  // ---------------- PLAYER DASHBOARD ----------------
  if (state.role === 'player') {
    const myClips = state.clips.filter((c) => c.playerId === currentPlayer.id);
    const myInvites = state.tryouts.filter((t) => t.playerId === currentPlayer.id);
    const myPendingInvites = myInvites.filter((t) => t.status === 'Pending');
    const myThreads = state.threads.filter((t) => t.playerId === currentPlayer.id);

    const completenessChecks = [
      Boolean(currentPlayer.bio.trim()),
      currentPlayer.verifiedApi,
      myClips.length > 0,
      currentPlayer.achievements.length > 0,
      currentPlayer.connectedAccounts.some((a) => a.connected),
      currentPlayer.languages.length > 0,
    ];
    const completenessPct = Math.round(
      (completenessChecks.filter(Boolean).length / completenessChecks.length) * 100
    );

    const handleSync = async () => {
      setSyncing(true);
      await syncPlayerStats(currentPlayer.id);
      setSyncing(false);
    };

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
          <div>
            <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
              Player Command Center
            </p>
            <h1 className="text-2xl font-semibold text-text-primary mt-1">
              Welcome back, {currentPlayer.displayName}{' '}
              <span className="font-mono-num text-accent">“{currentPlayer.handle}”</span>
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              Keep your API stats synced and highlight reel sharp for incoming scout searches.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-accent/40 bg-accent/10 hover:bg-accent/15 text-accent text-xs font-semibold transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Stats'}
            </button>
            <button
              type="button"
              onClick={() => setAddClipOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Clip
            </button>
            <Link
              to={`/cv/${currentPlayer.handle}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-accent" />
              Open My CV
            </Link>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <DashKpi
            label="Profile Completeness"
            value={`${completenessPct}%`}
            sub={completenessPct === 100 ? 'Scout-ready Esports CV' : 'Complete remaining fields'}
            icon={<CheckCircle2 className="w-4 h-4 text-status-verified" />}
            barPct={completenessPct}
          />
          <DashKpi
            label="Scout Profile Views"
            value={currentPlayer.profileViews.toLocaleString()}
            sub="+18% over last 14 days"
            icon={<Eye className="w-4 h-4 text-accent" />}
          />
          <DashKpi
            label="Pending Tryout Invites"
            value={String(myPendingInvites.length)}
            sub={`${myInvites.length} total tryouts on calendar`}
            icon={<Calendar className="w-4 h-4 text-accent" />}
          />
          <DashKpi
            label="API Sync Status"
            value={currentPlayer.stats.lastSyncedAt}
            sub={`${currentPlayer.apiSource} · ${currentPlayer.stats.matchesPlayed} matches`}
            icon={<RefreshCw className="w-4 h-4 text-status-verified" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pending Tryout Invites */}
          <section className="lg:col-span-7 bg-surface border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">
                Tryout Invites &amp; Upcoming Blocks
              </h2>
              <Link to="/calendar" className="text-xs text-accent hover:text-accent-hover">
                Full Calendar →
              </Link>
            </div>

            {myInvites.length === 0 ? (
              <p className="text-xs text-text-muted py-6 text-center">
                No tryout invites yet. Share your Esports CV link with teams!
              </p>
            ) : (
              <div className="space-y-3">
                {myInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3.5 rounded-lg bg-bg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-text-primary">
                          {inv.teamName}
                        </span>
                        <span className="text-[11px] font-mono-num text-accent">
                          {inv.date} · {inv.time} {inv.timezone}
                        </span>
                        <span
                          className={`px-2 py-0.2 rounded-full text-[10px] border ${
                            inv.status === 'Accepted'
                              ? 'text-status-verified bg-status-verified/10 border-status-verified/30'
                              : inv.status === 'Declined'
                              ? 'text-status-declined bg-status-declined/10 border-status-declined/30'
                              : 'text-accent bg-accent/10 border-accent/30'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary mt-1">{inv.format}</p>
                      <p className="text-[11px] text-text-muted mt-0.5 truncate">{inv.notes}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {inv.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateTryoutStatus(inv.id, 'Accepted')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-status-verified/15 hover:bg-status-verified/25 border border-status-verified/35 text-status-verified text-xs font-semibold"
                          >
                            <Check className="w-3 h-3" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateTryoutStatus(inv.id, 'Declined')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border hover:border-status-declined/40 text-text-secondary hover:text-status-declined text-xs"
                          >
                            <X className="w-3 h-3" />
                            Decline
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/messages?thread=${inv.threadId}`)}
                        className="px-2.5 py-1.5 rounded border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary"
                      >
                        Chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Right Column: Recent Messages + Open Team Roles */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-surface border border-border rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary">Recent Scout Messages</h2>
                <Link to="/messages" className="text-xs text-accent hover:text-accent-hover">
                  Inbox →
                </Link>
              </div>
              {myThreads.map((th) => (
                <Link
                  key={th.id}
                  to={`/messages?thread=${th.id}`}
                  className="block p-3 rounded-lg bg-bg border border-border hover:border-border-hover transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-text-primary">{th.teamName}</span>
                    <span className="font-mono-num text-[10px] text-text-muted">
                      {th.lastMessageAt}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-1 line-clamp-1">
                    {th.messages[th.messages.length - 1]?.text ?? 'Conversation started'}
                  </p>
                </Link>
              ))}
            </section>

            <section className="bg-surface border border-border rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary">Teams Hiring Your Role</h2>
                <Link
                  to={`/teams/${state.teams[0].slug}`}
                  className="text-xs text-accent hover:text-accent-hover"
                >
                  Browse Teams →
                </Link>
              </div>
              {state.teams.slice(0, 3).map((team) => (
                <Link
                  key={team.id}
                  to={`/teams/${team.slug}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-bg border border-border hover:border-border-hover transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-primary">{team.name}</p>
                    <p className="text-[11px] text-text-secondary truncate">
                      Open: {team.openings.map((o) => `${o.role} (${GAME_MAP[o.gameId]?.abbr})`).join(', ')}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-text-muted shrink-0" />
                </Link>
              ))}
            </section>
          </div>
        </div>

        <AddClipModal
          open={addClipOpen}
          onClose={() => setAddClipOpen(false)}
          playerId={currentPlayer.id}
          defaultGameId={currentPlayer.primaryGameId}
        />
      </div>
    );
  }

  // ---------------- SCOUT DASHBOARD ----------------
  if (state.role === 'scout') {
    const shortlistedPlayers = state.players.filter((p) => state.shortlistedIds.includes(p.id));
    const upcomingTryouts = state.tryouts.filter((t) => t.status !== 'Declined');

    const handlePostOpening = (e: React.FormEvent) => {
      e.preventDefault();
      if (!opRole) return;
      postRoleOpening(currentTeam.id, {
        gameId: opGameId,
        role: opRole,
        minRank: opMinRank,
        region: opRegion,
        type: opType,
        notes: opNotes.trim() || 'Structured 5-day scrim schedule with coaching staff.',
      });
      setOpNotes('');
      setPostOpeningOpen(false);
    };

    const selectedOpGame = GAME_MAP[opGameId];

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
          <div>
            <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
              Organization Scouting Hub · {currentTeam.name}
            </p>
            <h1 className="text-2xl font-semibold text-text-primary mt-1">
              Scout Dashboard
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              Signed in as {currentTeam.scoutName} ({currentTeam.scoutRole})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary"
            >
              Explore Talent Pool
            </Link>
            <Link
              to={`/teams/${currentTeam.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary"
            >
              <Building2 className="w-3.5 h-3.5 text-accent" />
              Team Page
            </Link>
            <button
              type="button"
              onClick={() => setPostOpeningOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Post Role Opening
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <DashKpi
            label="Shortlisted Talent"
            value={String(shortlistedPlayers.length)}
            sub="Tracked with private notes"
            icon={<Bookmark className="w-4 h-4 text-accent" />}
          />
          <DashKpi
            label="Active Role Openings"
            value={String(currentTeam.openings.length)}
            sub={`Live on ${currentTeam.name} profile`}
            icon={<Users className="w-4 h-4 text-accent" />}
          />
          <DashKpi
            label="Upcoming Tryouts"
            value={String(upcomingTryouts.length)}
            sub={`${state.tryouts.filter((t) => t.status === 'Accepted').length} confirmed`}
            icon={<Calendar className="w-4 h-4 text-status-verified" />}
          />
          <DashKpi
            label="Active Conversations"
            value={String(state.threads.length)}
            sub="Direct player DM threads"
            icon={<MessageSquare className="w-4 h-4 text-accent" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Open Roster Needs */}
          <section className="lg:col-span-6 bg-surface border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">
                Active Open Roster Needs ({currentTeam.openings.length})
              </h2>
              <button
                type="button"
                onClick={() => setPostOpeningOpen(true)}
                className="text-xs text-accent hover:text-accent-hover font-medium"
              >
                + Post New
              </button>
            </div>

            {currentTeam.openings.length === 0 ? (
              <p className="text-xs text-text-muted py-6 text-center">
                No active role openings. Post a role to attract applications.
              </p>
            ) : (
              <div className="space-y-3">
                {currentTeam.openings.map((op) => {
                  const g = GAME_MAP[op.gameId];
                  return (
                    <div
                      key={op.id}
                      className="p-3.5 rounded-lg bg-bg border border-border flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono-num text-[10px] font-semibold">
                            {g?.abbr ?? op.gameId}
                          </span>
                          <span className="text-xs font-semibold text-text-primary">
                            {op.role}
                          </span>
                          <span className="px-2 py-0.2 rounded bg-accent/10 border border-accent/25 text-accent text-[10px]">
                            {op.type}
                          </span>
                          <span className="text-[11px] font-mono-num text-text-muted">
                            {op.minRank} · {op.region}
                          </span>
                        </div>
                        <p className="text-xs text-text-secondary mt-1.5">{op.notes}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRoleOpening(currentTeam.id, op.id)}
                        aria-label="Close role opening"
                        className="p-1.5 rounded text-text-muted hover:text-status-declined hover:bg-elevated shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Shortlisted Candidates */}
          <section className="lg:col-span-6 bg-surface border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">
                Shortlisted Candidates ({shortlistedPlayers.length})
              </h2>
              <Link to="/discover" className="text-xs text-accent hover:text-accent-hover">
                Manage in Discover →
              </Link>
            </div>
            <div className="space-y-2.5">
              {shortlistedPlayers.map((p) => (
                <Link
                  key={p.id}
                  to={`/players/${p.handle}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-bg border border-border hover:border-border-hover transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={p.displayName}
                      handle={p.handle}
                      color={p.avatarColor}
                      imageUrl={p.customAvatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">
                        {p.handle}{' '}
                        <span className="text-text-muted font-normal">· {p.displayName}</span>
                      </p>
                      <p className="text-[11px] text-text-secondary font-mono-num truncate">
                        {GAME_MAP[p.primaryGameId]?.abbr} · {p.primaryRole} · {p.stats.kdaLabel}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-num text-accent shrink-0">
                    {p.stats.winrate}% WR
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Post Role Opening Modal */}
        <Modal
          open={postOpeningOpen}
          onClose={() => setPostOpeningOpen(false)}
          title="Post Role Opening"
          subtitle={`Publish an open roster spot on ${currentTeam.name}`}
        >
          <form onSubmit={handlePostOpening} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Game Title
                </label>
                <select
                  value={opGameId}
                  onChange={(e) => {
                    const g = GAME_MAP[e.target.value];
                    setOpGameId(e.target.value);
                    if (g) {
                      setOpRole(g.roles[0]);
                      setOpMinRank(g.ranks[Math.min(2, g.ranks.length - 1)]);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
                >
                  {GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Target Role
                </label>
                <select
                  value={opRole}
                  onChange={(e) => setOpRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
                >
                  {selectedOpGame?.roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Minimum Rank
                </label>
                <select
                  value={opMinRank}
                  onChange={(e) => setOpMinRank(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
                >
                  {selectedOpGame?.ranks.map((rk) => (
                    <option key={rk} value={rk}>
                      {rk}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Region
                </label>
                <select
                  value={opRegion}
                  onChange={(e) => setOpRegion(e.target.value as Region)}
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Spot Type
                </label>
                <select
                  value={opType}
                  onChange={(e) =>
                    setOpType(e.target.value as 'Starter' | 'Academy' | 'Substitute')
                  }
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
                >
                  <option value="Starter">Starter</option>
                  <option value="Academy">Academy</option>
                  <option value="Substitute">Substitute</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Requirements &amp; Notes
              </label>
              <textarea
                rows={3}
                value={opNotes}
                onChange={(e) => setOpNotes(e.target.value)}
                placeholder="Comms language, practice schedule, tournament goals..."
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary placeholder:text-text-muted resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setPostOpeningOpen(false)}
                className="px-3.5 py-2 rounded-md border border-border text-xs text-text-secondary hover:text-text-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold"
              >
                Publish Opening
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // ---------------- ADMIN MODERATION DASHBOARD ----------------
  const pendingVerifications = state.verificationRequests.filter((v) => v.status === 'Pending');
  const openFlags = state.flaggedClips.filter((f) => f.status === 'Open');

  // Top 8 games distribution for bar chart
  const gameCounts = GAMES.map((g) => ({
    name: g.abbr,
    players: state.players.filter(
      (p) => p.primaryGameId === g.id || p.secondaryGameIds.includes(g.id)
    ).length,
  }))
    .sort((a, b) => b.players - a.players)
    .slice(0, 10);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-border">
        <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
          Admin Trust &amp; Safety
        </p>
        <h1 className="text-2xl font-semibold text-text-primary mt-1">
          Moderation &amp; Verification Dashboard
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Approve API verification badges, resolve clip reports, and track game pool distribution.
        </p>
      </div>

      {/* Admin KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashKpi
          label="Total Platform Profiles"
          value={String(state.players.length)}
          sub={`${state.teams.length} registered orgs`}
          icon={<Users className="w-4 h-4 text-accent" />}
        />
        <DashKpi
          label="Pending Verifications"
          value={String(pendingVerifications.length)}
          sub={`${state.verificationRequests.length} total requests`}
          icon={<Shield className="w-4 h-4 text-status-pending" />}
        />
        <DashKpi
          label="Open Flagged Clips"
          value={String(openFlags.length)}
          sub={`${state.clips.length} active highlight reels`}
          icon={<Flag className="w-4 h-4 text-status-declined" />}
        />
        <DashKpi
          label="Verified API Rate"
          value={`${Math.round(
            (state.players.filter((p) => p.verifiedApi).length / state.players.length) * 100
          )}%`}
          sub="Live across 20 supported titles"
          icon={<CheckCircle2 className="w-4 h-4 text-status-verified" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Verification Queue */}
        <section className="lg:col-span-6 bg-surface border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">
              API Verification Queue
            </h2>
            <span className="text-xs font-mono-num text-status-pending">
              {pendingVerifications.length} pending
            </span>
          </div>

          <div className="space-y-3">
            {state.verificationRequests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-lg bg-bg border border-border space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/players/${req.playerHandle}`}
                        className="text-xs font-semibold text-text-primary hover:text-accent"
                      >
                        {req.playerName} (@{req.playerHandle})
                      </Link>
                      <span className="px-1.5 py-0.2 rounded bg-elevated border border-border font-mono-num text-[10px]">
                        {GAME_MAP[req.gameId]?.abbr ?? req.gameId}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono-num text-text-secondary mt-0.5">
                      {req.apiSource} · ID: {req.externalId}
                    </p>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                      req.status === 'Approved'
                        ? 'text-status-verified bg-status-verified/10 border-status-verified/30'
                        : req.status === 'Rejected'
                        ? 'text-status-declined bg-status-declined/10 border-status-declined/30'
                        : 'text-status-pending bg-status-pending/10 border-status-pending/30'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <p className="text-xs text-text-muted">{req.note}</p>

                {req.status === 'Pending' && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => resolveVerification(req.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-status-verified/15 hover:bg-status-verified/25 border border-status-verified/35 text-status-verified text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve Badge
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveVerification(req.id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-status-declined/10 hover:bg-status-declined/20 border border-status-declined/30 text-status-declined text-xs font-medium"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Flagged Clips Queue */}
        <section className="lg:col-span-6 bg-surface border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">
              Reported Clips Queue
            </h2>
            <span className="text-xs font-mono-num text-status-declined">
              {openFlags.length} open
            </span>
          </div>

          <div className="space-y-3">
            {state.flaggedClips.map((rep) => (
              <div
                key={rep.id}
                className="p-3.5 rounded-lg bg-bg border border-border space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-primary">{rep.clipTitle}</p>
                    <p className="text-[11px] text-text-secondary mt-0.5">
                      @{rep.playerHandle} · {GAME_MAP[rep.gameId]?.abbr} · Reported by{' '}
                      {rep.reportedBy} ({rep.reportedAt})
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                      rep.status === 'Kept'
                        ? 'text-status-verified bg-status-verified/10 border-status-verified/30'
                        : rep.status === 'Removed'
                        ? 'text-status-declined bg-status-declined/10 border-status-declined/30'
                        : 'text-status-pending bg-status-pending/10 border-status-pending/30'
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>

                <p className="text-xs text-status-declined/90 bg-status-declined/5 border border-status-declined/20 rounded px-2.5 py-1.5">
                  Reason: {rep.reason}
                </p>

                {rep.status === 'Open' && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => resolveFlaggedClip(rep.id, 'Kept')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border hover:border-border-hover bg-elevated text-text-primary text-xs font-medium"
                    >
                      <Check className="w-3.5 h-3.5 text-status-verified" />
                      Keep Clip
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveFlaggedClip(rep.id, 'Removed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-status-declined/15 hover:bg-status-declined/25 border border-status-declined/35 text-status-declined text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Clip
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Platform Game Distribution Chart */}
      <section className="bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Platform Game Distribution (Top 10 Active Titles)
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Players listing each competitive title as primary or secondary game
            </p>
          </div>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gameCounts} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="#232332" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#A19EB3', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#6B687D', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(183,148,246,0.08)' }}
                contentStyle={{
                  backgroundColor: '#181822',
                  borderColor: '#3C3454',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Bar dataKey="players" fill="#B794F6" radius={[4, 4, 0, 0]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

const DashKpi: React.FC<{
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  barPct?: number;
}> = ({ label, value, sub, icon, barPct }) => (
  <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-text-secondary">{label}</span>
      {icon}
    </div>
    <p className="text-xl font-mono-num font-bold text-text-primary mt-2.5 truncate">{value}</p>
    {barPct !== undefined && (
      <div className="w-full h-1.5 rounded-full bg-bg border border-border mt-2 overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: `${barPct}%` }}
        />
      </div>
    )}
    <p className="text-[11px] text-text-muted mt-1.5 truncate">{sub}</p>
  </div>
);
