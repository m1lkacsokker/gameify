import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  RefreshCw,
  Bookmark,
  MessageSquare,
  CalendarPlus,
  FileText,
  Upload,
  Edit3,
  Copy,
  Globe,
  Clock,
  Trophy,
  Plus,
  Check,
  Award,
  ArrowLeft,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { GAME_MAP, SOFT_SKILLS } from '../data/games';
import { Avatar } from '../components/Avatar';
import { HighlightCard } from '../components/HighlightCard';
import { VideoModal } from '../components/VideoModal';
import { AddClipModal } from '../components/AddClipModal';
import { TryoutInviteModal } from '../components/TryoutInviteModal';

export const PlayerProfilePage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const {
    state,
    currentPlayer,
    syncPlayerStats,
    toggleEndorsement,
    toggleShortlist,
    openOrCreateThread,
    incrementClipViews,
    addToast,
  } = useApp();

  const player = state.players.find(
    (p) => p.handle.toLowerCase() === (handle || '').toLowerCase()
  );

  const [syncing, setSyncing] = useState(false);
  const [chartMetric, setChartMetric] = useState<'rating' | 'winrate'>('rating');
  const [activeClipIndex, setActiveClipIndex] = useState<number | null>(null);
  const [addClipOpen, setAddClipOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  if (!player) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-semibold text-text-primary">Player profile not found</h1>
        <p className="text-sm text-text-secondary mt-2">
          No competitor with handle <span className="font-mono-num text-accent">@{handle}</span>{' '}
          exists in the directory.
        </p>
        <Link
          to="/discover"
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent text-bg text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Discover
        </Link>
      </div>
    );
  }

  const game = GAME_MAP[player.primaryGameId];
  const playerClips = state.clips.filter((c) => c.playerId === player.id);
  const isOwner = state.role === 'player' && player.id === currentPlayer.id;
  const isScout = state.role === 'scout';
  const isShortlisted = state.shortlistedIds.includes(player.id);
  const myEndorsedSkills = state.myEndorsements[player.id] ?? [];

  const handleSync = async () => {
    setSyncing(true);
    await syncPlayerStats(player.id);
    setSyncing(false);
  };

  const handleCopyCvLink = () => {
    const url = `${window.location.origin}${window.location.pathname}#/cv/${player.handle}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    addToast('Esports CV link copied', url, 'success');
  };

  const handleMessagePlayer = () => {
    const threadId = openOrCreateThread(player.id);
    navigate(`/messages?thread=${threadId}`);
  };

  const availabilityBadge =
    player.availability === 'LFT - Looking for Team'
      ? 'text-status-verified bg-status-verified/10 border-status-verified/25'
      : player.availability === 'Open to Offers'
      ? 'text-accent bg-accent/10 border-accent/30'
      : player.availability === 'Sub / Tryout Only'
      ? 'text-status-pending bg-status-pending/10 border-status-pending/25'
      : 'text-text-muted bg-elevated border-border';

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between text-xs text-text-muted">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Discover Players
        </Link>
        <span className="font-mono-num">
          {player.profileViews.toLocaleString()} scout views
        </span>
      </div>

      {/* Profile Header Card */}
      <section className="bg-surface border border-border rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          {/* Identity */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <Avatar
              name={player.displayName}
              handle={player.handle}
              color={player.avatarColor}
              imageUrl={player.customAvatarUrl}
              size="xl"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-text-primary tracking-tight">
                  {player.displayName}
                </h1>
                <span className="text-lg font-mono-num text-accent font-medium">
                  “{player.handle}”
                </span>
                {player.verifiedApi ? (
                  <span
                    title={`Verified via ${player.apiSource} API`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-verified/10 border border-status-verified/30 text-status-verified text-[11px] font-medium cursor-help"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified · {player.apiSource}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-pending/10 border border-status-pending/30 text-status-pending text-[11px] font-medium">
                    Verification Pending
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-mono-num font-semibold border"
                  style={{
                    backgroundColor: `${game?.accentColor ?? '#B794F6'}18`,
                    borderColor: `${game?.accentColor ?? '#B794F6'}44`,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: game?.accentColor ?? '#B794F6' }}
                  />
                  {game?.name ?? player.primaryGameId}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-elevated border border-border text-text-primary font-medium">
                  {player.primaryRole}
                  {player.secondaryRole ? ` / ${player.secondaryRole}` : ''}
                </span>
                {player.secondaryGameIds.map((sg) => (
                  <span
                    key={sg}
                    className="px-2 py-0.5 rounded bg-bg border border-border text-text-muted font-mono-num text-[11px]"
                  >
                    +{GAME_MAP[sg]?.abbr ?? sg}
                  </span>
                ))}
                <span className={`px-2.5 py-0.5 rounded border text-[11px] font-medium ${availabilityBadge}`}>
                  {player.availability}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-text-muted" />
                  {player.countryName} ({player.countryCode}) · {player.region}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-text-muted" />
                  {player.timezone}
                </span>
                <span>Languages: {player.languages.join(', ')}</span>
                {player.ageBracket && <span>Age: {player.ageBracket}</span>}
              </div>
            </div>
          </div>

          {/* Role-Aware Action Bar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isOwner ? (
              <>
                <button
                  type="button"
                  onClick={handleSync}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-accent/40 bg-accent/10 hover:bg-accent/15 text-accent text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Syncing...' : 'Sync Stats'}
                </button>
                <button
                  type="button"
                  onClick={() => setAddClipOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Clip
                </button>
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-elevated text-xs font-medium text-text-primary transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Profile
                </Link>
                <button
                  type="button"
                  onClick={handleCopyCvLink}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy CV
                </button>
              </>
            ) : isScout ? (
              <>
                <button
                  type="button"
                  onClick={() => toggleShortlist(player.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                    isShortlisted
                      ? 'bg-accent/15 border-accent/40 text-accent'
                      : 'border-border hover:border-border-hover bg-elevated text-text-primary'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-current' : ''}`} />
                  {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                </button>
                <button
                  type="button"
                  onClick={handleMessagePlayer}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-elevated text-xs font-medium text-text-primary transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Message
                </button>
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Invite to Tryout
                </button>
              </>
            ) : null}

            <Link
              to={`/cv/${player.handle}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-accent" />
              Esports CV
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 columns: Stats Panel, Clips, Bio & Match History */}
        <div className="lg:col-span-8 space-y-6">
          {/* Mocked API Stats Panel */}
          <section className="bg-surface border border-border rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  Verified Competitive Stats
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Source: <span className="text-text-secondary">{player.apiSource} API</span> · Last
                  synced:{' '}
                  <span className="font-mono-num text-accent">{player.stats.lastSyncedAt}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-hover hover:border-accent/50 bg-elevated text-xs font-medium text-text-primary transition-colors disabled:opacity-60 self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-accent ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing with API...' : 'Sync Stats'}
              </button>
            </div>

            {/* KPI Cards */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <KpiBox label="Current Rank" value={player.stats.currentRank} small />
              <KpiBox label="Peak Rank" value={player.stats.peakRank} small />
              <KpiBox label="Rating / KDA" value={player.stats.kdaLabel} accent />
              <KpiBox label="Winrate" value={`${player.stats.winrate}%`} />
              <KpiBox label="Matches" value={player.stats.matchesPlayed.toLocaleString()} />
              <div className="p-3 rounded-lg bg-bg border border-border flex flex-col justify-between">
                <span className="text-[10px] uppercase tracking-wider text-text-muted">
                  Recent Form
                </span>
                <div className="flex items-center gap-1 mt-2">
                  {player.stats.recentForm.map((res, i) => (
                    <span
                      key={i}
                      title={res === 'W' ? 'Win' : 'Loss'}
                      className={`w-4 h-4 rounded text-[10px] font-mono-num font-bold inline-flex items-center justify-center ${
                        res === 'W'
                          ? 'bg-status-verified/15 text-status-verified border border-status-verified/30'
                          : 'bg-status-declined/15 text-status-declined border border-status-declined/30'
                      }`}
                    >
                      {res}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Performance Trend Chart */}
            <div className="mt-5 pt-4 border-t border-border">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-xs font-medium text-text-secondary">
                  10-Week Performance Trend
                </p>
                <div className="inline-flex rounded-md bg-bg border border-border p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setChartMetric('rating')}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      chartMetric === 'rating'
                        ? 'bg-elevated text-accent font-medium'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    Rating / KDA
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('winrate')}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      chartMetric === 'winrate'
                        ? 'bg-elevated text-accent font-medium'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    Winrate %
                  </button>
                </div>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={player.stats.trend}
                    margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="lavenderArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B794F6" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#B794F6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#232332" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="week"
                      tick={{ fill: '#6B687D', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#6B687D', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                      domain={chartMetric === 'winrate' ? [35, 85] : ['auto', 'auto']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#181822',
                        borderColor: '#3C3454',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono',
                        color: '#F4F4F7',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={chartMetric}
                      stroke="#B794F6"
                      strokeWidth={2}
                      fill="url(#lavenderArea)"
                      activeDot={{ r: 4, fill: '#CEB5FF', stroke: '#0B0B0F', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Compact Recent Match History */}
            <div className="mt-5 pt-4 border-t border-border">
              <p className="text-xs font-medium text-text-secondary mb-2.5">
                Recent Verified Matches
              </p>
              <div className="divide-y divide-border rounded-lg border border-border bg-bg overflow-hidden">
                {player.stats.recentMatches.map((m) => (
                  <div
                    key={m.id}
                    className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-surface/80 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-5 rounded text-[10px] font-mono-num font-bold inline-flex items-center justify-center shrink-0 ${
                          m.result === 'W'
                            ? 'bg-status-verified/15 text-status-verified'
                            : 'bg-status-declined/15 text-status-declined'
                        }`}
                      >
                        {m.result}
                      </span>
                      <span className="font-medium text-text-primary truncate">{m.mapOrMode}</span>
                      <span className="text-text-muted truncate">vs {m.opponent}</span>
                    </div>
                    <div className="flex items-center gap-4 font-mono-num text-[11px] shrink-0">
                      <span className="text-text-primary">{m.score}</span>
                      <span className="text-accent">{m.kda}</span>
                      <span className="text-text-muted hidden sm:inline">{m.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Highlight Clips Gallery */}
          <section className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  Highlight Clips ({playerClips.length})
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Curated match film for scouts · Supports YouTube, Twitch, Medal &amp; local video
                  previews
                </p>
              </div>
              {(isOwner || state.role === 'player') && (
                <button
                  type="button"
                  onClick={() => setAddClipOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Clip
                </button>
              )}
            </div>

            {playerClips.length === 0 ? (
              <div className="py-10 text-center rounded-lg bg-bg border border-dashed border-border">
                <p className="text-xs text-text-secondary">
                  No highlight clips uploaded for this player yet.
                </p>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => setAddClipOpen(true)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-bg text-xs font-semibold"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Add First Highlight
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {playerClips.map((clip, idx) => (
                  <HighlightCard
                    key={clip.id}
                    clip={clip}
                    onOpen={() => {
                      incrementClipViews(clip.id);
                      setActiveClipIndex(idx);
                    }}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Bio, Playstyle & Achievements */}
          <section className="bg-surface border border-border rounded-xl p-5 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Player Overview &amp; Bio</h2>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">{player.bio}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-bg border border-border">
              <p className="text-[11px] uppercase tracking-wider text-accent font-semibold">
                Playstyle Profile
              </p>
              <p className="mt-1 text-xs text-text-primary leading-relaxed">{player.playstyle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {/* Achievements Timeline */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-semibold text-text-muted mb-3 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-accent" />
                  Tournament Achievements
                </h3>
                {player.achievements.length === 0 ? (
                  <p className="text-xs text-text-muted">No recorded tournament results yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {player.achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className="p-3 rounded-lg bg-bg border border-border flex items-start gap-3"
                      >
                        <span
                          className={`px-2 py-0.5 rounded font-mono-num text-[11px] font-bold shrink-0 ${
                            ach.tier === 'gold'
                              ? 'bg-status-pending/15 text-status-pending border border-status-pending/30'
                              : ach.tier === 'silver'
                              ? 'bg-text-secondary/15 text-text-primary border border-border-hover'
                              : 'bg-accent/10 text-accent border border-accent/25'
                          }`}
                        >
                          {ach.placement}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-text-primary">{ach.event}</p>
                          <p className="text-[11px] text-text-muted mt-0.5">
                            {ach.team} · <span className="font-mono-num">{ach.year}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Past Teams */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-semibold text-text-muted mb-3 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-accent" />
                  Past Teams &amp; Rosters
                </h3>
                {player.pastTeams.length === 0 ? (
                  <p className="text-xs text-text-muted">Independent / Free Agent competitor.</p>
                ) : (
                  <div className="space-y-2.5">
                    {player.pastTeams.map((pt) => (
                      <div
                        key={pt.id}
                        className="p-3 rounded-lg bg-bg border border-border flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-text-primary truncate">
                            {pt.name}
                          </p>
                          <p className="text-[11px] text-text-secondary">{pt.role}</p>
                        </div>
                        <span className="text-[11px] font-mono-num text-text-muted shrink-0">
                          {pt.period}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right 4 columns: Endorsements, Schedule, Connected Accounts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Teammate Soft-Skill Endorsements */}
          <section className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-sm font-semibold text-text-primary">
                Teammate Endorsements
              </h2>
              <span className="text-[11px] font-mono-num text-text-muted">Click to endorse</span>
            </div>
            <p className="text-xs text-text-secondary mb-4">
              Peer-verified comms, discipline, and team culture signals.
            </p>

            <div className="flex flex-wrap gap-2">
              {SOFT_SKILLS.map((skill) => {
                const count = player.endorsements[skill] ?? 0;
                const endorsed = myEndorsedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleEndorsement(player.id, skill)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-all duration-150 ${
                      endorsed
                        ? 'bg-accent/15 border-accent/45 text-text-primary'
                        : count > 0
                        ? 'bg-bg border-border hover:border-border-hover text-text-secondary hover:text-text-primary'
                        : 'bg-bg/50 border-border/60 hover:border-border-hover text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {endorsed ? (
                      <Check className="w-3 h-3 text-accent" />
                    ) : (
                      <Plus className="w-3 h-3 text-text-muted" />
                    )}
                    <span>{skill}</span>
                    <span className="font-mono-num text-[11px] text-accent font-semibold">
                      · {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Practice & Scrim Schedule Availability */}
          <section className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-semibold text-text-primary">Practice Availability</h2>
              <span className="text-[11px] font-mono-num text-text-muted">{player.timezone}</span>
            </div>
            <div className="space-y-1.5">
              {player.schedule.map((row) => (
                <div
                  key={row.day}
                  className="flex items-center justify-between px-3 py-2 rounded-md bg-bg border border-border text-xs"
                >
                  <span className="font-mono-num font-medium text-text-primary w-10">
                    {row.day}
                  </span>
                  <span
                    className={`font-mono-num text-[11px] ${
                      row.available ? 'text-text-secondary' : 'text-text-muted'
                    }`}
                  >
                    {row.slots}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      row.available ? 'bg-status-verified' : 'bg-border-hover'
                    }`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Connected Accounts */}
          <section className="bg-surface border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-3">Connected Accounts</h2>
            <div className="space-y-2">
              {player.connectedAccounts
                .filter((acc) => acc.connected)
                .map((acc) => (
                  <div
                    key={acc.provider}
                    className="flex items-center justify-between px-3 py-2 rounded-md bg-bg border border-border text-xs"
                  >
                    <span className="text-text-secondary font-medium">{acc.provider}</span>
                    <span className="font-mono-num text-[11px] text-text-primary truncate max-w-[180px]">
                      {acc.handle || 'Linked'}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>

      {activeClipIndex !== null && (
        <VideoModal
          clips={playerClips}
          activeIndex={activeClipIndex}
          onClose={() => setActiveClipIndex(null)}
          onChangeIndex={(next) => {
            setActiveClipIndex(next);
            incrementClipViews(playerClips[next].id);
          }}
          getPlayerHandle={() => player.handle}
        />
      )}

      <AddClipModal
        open={addClipOpen}
        onClose={() => setAddClipOpen(false)}
        playerId={player.id}
        defaultGameId={player.primaryGameId}
      />

      <TryoutInviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        defaultPlayerId={player.id}
      />
    </div>
  );
};

const KpiBox: React.FC<{
  label: string;
  value: string;
  accent?: boolean;
  small?: boolean;
}> = ({ label, value, accent, small }) => (
  <div className="p-3 rounded-lg bg-bg border border-border flex flex-col justify-between">
    <span className="text-[10px] uppercase tracking-wider text-text-muted">{label}</span>
    <span
      className={`font-mono-num font-semibold mt-1.5 truncate ${
        small ? 'text-xs' : 'text-sm'
      } ${accent ? 'text-accent' : 'text-text-primary'}`}
      title={value}
    >
      {value}
    </span>
  </div>
);
