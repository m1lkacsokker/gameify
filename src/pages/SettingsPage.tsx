import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  User,
  Users,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GAMES,
  GAME_MAP,
  REGIONS,
  LANGUAGES,
  AVAILABILITY_OPTIONS,
} from '../data/games';
import { Achievement, AvailabilityStatus, DemoRole, Region } from '../types';
import { Avatar } from '../components/Avatar';

export const SettingsPage: React.FC = () => {
  const { state, currentPlayer, updatePlayerProfile, setRole, resetDemoData, addToast } = useApp();

  const [displayName, setDisplayName] = useState(currentPlayer.displayName);
  const [handle, setHandle] = useState(currentPlayer.handle);
  const [bio, setBio] = useState(currentPlayer.bio);
  const [playstyle, setPlaystyle] = useState(currentPlayer.playstyle);
  const [region, setRegion] = useState<Region>(currentPlayer.region);
  const [countryName, setCountryName] = useState(currentPlayer.countryName);
  const [countryCode, setCountryCode] = useState(currentPlayer.countryCode);
  const [languages, setLanguages] = useState<string[]>(currentPlayer.languages);
  const [availability, setAvailability] = useState<AvailabilityStatus>(currentPlayer.availability);
  const [primaryGameId, setPrimaryGameId] = useState(currentPlayer.primaryGameId);
  const [secondaryGameIds, setSecondaryGameIds] = useState<string[]>(
    currentPlayer.secondaryGameIds
  );
  const [primaryRole, setPrimaryRole] = useState(currentPlayer.primaryRole);
  const [secondaryRole, setSecondaryRole] = useState(currentPlayer.secondaryRole || '');
  const [rankIndex, setRankIndex] = useState(currentPlayer.stats.rankIndex);
  const [achievements, setAchievements] = useState<Achievement[]>(currentPlayer.achievements);
  const [connectedAccounts, setConnectedAccounts] = useState(currentPlayer.connectedAccounts);
  const [customAvatarUrl, setCustomAvatarUrl] = useState(currentPlayer.customAvatarUrl || '');
  const [discordHandle, setDiscordHandle] = useState(currentPlayer.discordHandle);

  // New achievement row inputs
  const [newAchPlace, setNewAchPlace] = useState('1st');
  const [newAchEvent, setNewAchEvent] = useState('');
  const [newAchTeam, setNewAchTeam] = useState('');
  const [newAchYear, setNewAchYear] = useState('2026');

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const primaryGame = GAME_MAP[primaryGameId];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarUrl(reader.result);
        addToast('Avatar preview loaded', 'Click Save Profile to persist.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const toggleSecondaryGame = (gameId: string) => {
    if (gameId === primaryGameId) return;
    setSecondaryGameIds((prev) =>
      prev.includes(gameId)
        ? prev.filter((id) => id !== gameId)
        : prev.length < 3
        ? [...prev, gameId]
        : prev
    );
  };

  const addAchievement = () => {
    if (!newAchEvent.trim()) return;
    const tier: Achievement['tier'] =
      newAchPlace.startsWith('1')
        ? 'gold'
        : newAchPlace.startsWith('2')
        ? 'silver'
        : newAchPlace.startsWith('3')
        ? 'bronze'
        : 'notable';
    setAchievements((prev) => [
      {
        id: `a-${Date.now()}`,
        placement: newAchPlace.trim() || 'Top 8',
        event: newAchEvent.trim(),
        team: newAchTeam.trim() || 'Free Agent',
        year: newAchYear.trim() || '2026',
        tier,
      },
      ...prev,
    ]);
    setNewAchEvent('');
    setNewAchTeam('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = handle.trim().replace(/\s+/g, '') || currentPlayer.handle;
    const gameCfg = GAME_MAP[primaryGameId];
    const safeRankIdx = Math.min(rankIndex, (gameCfg?.ranks.length ?? 1) - 1);
    const nextRankName = gameCfg?.ranks[safeRankIdx] ?? currentPlayer.stats.currentRank;

    updatePlayerProfile(currentPlayer.id, {
      displayName: displayName.trim() || currentPlayer.displayName,
      handle: cleanHandle,
      bio: bio.trim(),
      playstyle: playstyle.trim(),
      region,
      countryName: countryName.trim() || currentPlayer.countryName,
      countryCode: countryCode.trim().toUpperCase().slice(0, 2) || currentPlayer.countryCode,
      languages: languages.length > 0 ? languages : ['English'],
      availability,
      primaryGameId,
      secondaryGameIds,
      primaryRole,
      secondaryRole: secondaryRole || undefined,
      apiSource: gameCfg?.apiSource ?? currentPlayer.apiSource,
      achievements,
      connectedAccounts,
      customAvatarUrl: customAvatarUrl || undefined,
      discordHandle: discordHandle.trim() || currentPlayer.discordHandle,
      stats: {
        ...currentPlayer.stats,
        currentRank: nextRankName,
        rankIndex: safeRankIdx,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
            Account &amp; Demo Controls
          </p>
          <h1 className="text-2xl font-semibold text-text-primary mt-1">
            Edit Profile &amp; Settings
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            All changes save automatically to localStorage and update your live Esports CV.
          </p>
        </div>
        <Link
          to={`/players/${currentPlayer.handle}`}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary self-start sm:self-auto"
        >
          View Live Profile
          <ExternalLink className="w-3.5 h-3.5 text-accent" />
        </Link>
      </div>

      {/* Demo Controls Card */}
      <section className="bg-surface border border-border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Demo Role &amp; Storage Controls</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Switch demo perspectives anytime or wipe localStorage back to clean sample data.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                { id: 'player', label: 'Player View', icon: User },
                { id: 'scout', label: 'Scout / Team View', icon: Users },
                { id: 'admin', label: 'Admin View', icon: Shield },
              ] as { id: DemoRole; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((item) => {
              const Icon = item.icon;
              const active = state.role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-accent/15 border-accent/45 text-accent'
                      : 'bg-bg border-border hover:border-border-hover text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            window.location.reload();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-status-declined/35 bg-status-declined/10 hover:bg-status-declined/20 text-status-declined text-xs font-semibold transition-colors shrink-0 self-start md:self-center"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </section>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Identity & Avatar */}
        <section className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-primary">Player Identity</h2>

          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-border">
            <Avatar
              name={displayName}
              handle={handle}
              color={currentPlayer.avatarColor}
              imageUrl={customAvatarUrl || undefined}
              size="lg"
            />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border hover:border-border-hover bg-bg text-xs text-text-primary"
                >
                  <Upload className="w-3.5 h-3.5 text-accent" />
                  Upload Avatar Preview
                </button>
                {customAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => setCustomAvatarUrl('')}
                    className="text-xs text-text-muted hover:text-status-declined"
                  >
                    Use Monogram
                  </button>
                )}
              </div>
              <p className="text-[11px] text-text-muted">
                Stored locally via FileReader preview · Falls back to stylized monogram avatar
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                In-Game Handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Discord Tag
              </label>
              <input
                type="text"
                value={discordHandle}
                onChange={(e) => setDiscordHandle(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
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
                Country
              </label>
              <input
                type="text"
                value={countryName}
                onChange={(e) => setCountryName(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Country Code (2 letters)
              </label>
              <input
                type="text"
                maxLength={2}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Availability Status
            </label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              {AVAILABILITY_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Spoken Languages
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((lang) => {
                const active = languages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`px-2.5 py-1 rounded text-xs border transition-colors ${
                      active
                        ? 'bg-accent/15 border-accent/40 text-accent font-medium'
                        : 'bg-bg border-border text-text-secondary hover:border-border-hover'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Competitive Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Playstyle Summary
            </label>
            <input
              type="text"
              value={playstyle}
              onChange={(e) => setPlaystyle(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            />
          </div>
        </section>

        {/* Competitive Games & Roles */}
        <section className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-primary">Games, Roles &amp; Rank</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Primary Game
              </label>
              <select
                value={primaryGameId}
                onChange={(e) => {
                  const nextGame = GAME_MAP[e.target.value];
                  setPrimaryGameId(e.target.value);
                  setSecondaryGameIds((prev) => prev.filter((id) => id !== e.target.value));
                  if (nextGame) {
                    setPrimaryRole(nextGame.roles[0]);
                    setSecondaryRole('');
                    setRankIndex(Math.min(2, nextGame.ranks.length - 1));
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
                Primary Role
              </label>
              <select
                value={primaryRole}
                onChange={(e) => setPrimaryRole(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
              >
                {primaryGame?.roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Secondary Role
              </label>
              <select
                value={secondaryRole}
                onChange={(e) => setSecondaryRole(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
              >
                <option value="">None</option>
                {primaryGame?.roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Current Rank
              </label>
              <select
                value={rankIndex}
                onChange={(e) => setRankIndex(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
              >
                {primaryGame?.ranks.map((rk, idx) => (
                  <option key={rk} value={idx}>
                    {rk}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Secondary Titles (up to 3)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GAMES.filter((g) => g.id !== primaryGameId).map((g) => {
                const active = secondaryGameIds.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleSecondaryGame(g.id)}
                    className={`px-2 py-1 rounded text-[11px] font-mono-num border transition-colors ${
                      active
                        ? 'bg-accent/15 border-accent/40 text-accent font-medium'
                        : 'bg-bg border-border text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {g.abbr}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Achievements Editor */}
        <section className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-primary">Tournament Achievements</h2>

          <div className="space-y-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-bg border border-border text-xs"
              >
                <div className="min-w-0">
                  <span className="font-mono-num font-bold text-accent mr-2">
                    {ach.placement}
                  </span>
                  <span className="text-text-primary font-medium">{ach.event}</span>
                  <span className="text-text-muted">
                    {' '}
                    · {ach.team} ({ach.year})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAchievements((prev) => prev.filter((item) => item.id !== ach.id))
                  }
                  aria-label="Remove achievement"
                  className="p-1 rounded text-text-muted hover:text-status-declined"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-border">
            <input
              type="text"
              value={newAchPlace}
              onChange={(e) => setNewAchPlace(e.target.value)}
              placeholder="1st / Top 8"
              className="sm:col-span-2 px-2.5 py-1.5 rounded bg-bg border border-border font-mono-num text-xs text-text-primary"
            />
            <input
              type="text"
              value={newAchEvent}
              onChange={(e) => setNewAchEvent(e.target.value)}
              placeholder="Tournament / League Name"
              className="sm:col-span-5 px-2.5 py-1.5 rounded bg-bg border border-border text-xs text-text-primary"
            />
            <input
              type="text"
              value={newAchTeam}
              onChange={(e) => setNewAchTeam(e.target.value)}
              placeholder="Team Name"
              className="sm:col-span-2 px-2.5 py-1.5 rounded bg-bg border border-border text-xs text-text-primary"
            />
            <input
              type="text"
              value={newAchYear}
              onChange={(e) => setNewAchYear(e.target.value)}
              placeholder="2026"
              className="sm:col-span-1 px-2.5 py-1.5 rounded bg-bg border border-border font-mono-num text-xs text-text-primary"
            />
            <button
              type="button"
              onClick={addAchievement}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-elevated hover:bg-border border border-border-hover text-xs font-medium text-text-primary"
            >
              <Plus className="w-3.5 h-3.5 text-accent" />
              Add Row
            </button>
          </div>
        </section>

        {/* Connected Accounts */}
        <section className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Connected Competitive Accounts (Mock API Integrations)
          </h2>
          <div className="space-y-2.5">
            {connectedAccounts.map((acc, idx) => (
              <div
                key={acc.provider}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-bg border border-border"
              >
                <div className="flex items-center gap-2.5 min-w-[130px]">
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      acc.connected ? 'text-status-verified' : 'text-text-muted opacity-40'
                    }`}
                  />
                  <span className="text-xs font-semibold text-text-primary">{acc.provider}</span>
                </div>

                <input
                  type="text"
                  value={acc.handle}
                  onChange={(e) => {
                    const val = e.target.value;
                    setConnectedAccounts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, handle: val } : item))
                    );
                  }}
                  placeholder={`Enter ${acc.provider} handle / ID`}
                  className="flex-1 px-3 py-1.5 rounded bg-surface border border-border font-mono-num text-xs text-text-primary"
                />

                <button
                  type="button"
                  role="switch"
                  aria-checked={acc.connected}
                  onClick={() =>
                    setConnectedAccounts((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, connected: !item.connected } : item
                      )
                    )
                  }
                  className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors shrink-0 ${
                    acc.connected
                      ? 'bg-status-verified/15 border-status-verified/35 text-status-verified'
                      : 'bg-surface border-border text-text-muted hover:text-text-primary'
                  }`}
                >
                  {acc.connected ? 'Connected' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
};
