import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  LayoutGrid,
  Table2,
  Bookmark,
  Scale,
  CheckCircle2,
  CalendarPlus,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GAMES,
  GAME_MAP,
  REGIONS,
  LANGUAGES,
  AVAILABILITY_OPTIONS,
  SOFT_SKILLS,
} from '../data/games';
import { Region, AvailabilityStatus, SoftSkill } from '../types';
import { PlayerCard } from '../components/PlayerCard';
import { Avatar } from '../components/Avatar';
import { ShortlistDrawer } from '../components/ShortlistDrawer';
import { CompareModal } from '../components/CompareModal';
import { TryoutInviteModal } from '../components/TryoutInviteModal';

type SortOption = 'best_match' | 'winrate' | 'endorsed' | 'kda' | 'recent';

export const DiscoverPage: React.FC = () => {
  const { state, toggleShortlist, compareIds, toggleCompare } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState<string>(searchParams.get('game') || '');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [minRankIndex, setMinRankIndex] = useState<number>(-1);
  const [selectedRegion, setSelectedRegion] = useState<Region | ''>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityStatus | ''>('');
  const [selectedSoftSkills, setSelectedSoftSkills] = useState<SoftSkill[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minWinrate, setMinWinrate] = useState<number>(0);
  const [minKda, setMinKda] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('best_match');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [invitePlayerId, setInvitePlayerId] = useState<string | null>(null);

  // Sync ?game= URL param on navigation
  useEffect(() => {
    const paramGame = searchParams.get('game');
    if (paramGame && GAME_MAP[paramGame] && paramGame !== selectedGame) {
      setSelectedGame(paramGame);
      setSelectedRole('');
      setMinRankIndex(-1);
    }
  }, [searchParams, selectedGame]);

  const activeGameConfig = selectedGame ? GAME_MAP[selectedGame] : undefined;

  const handleGameChange = (gameId: string) => {
    setSelectedGame(gameId);
    setSelectedRole('');
    setMinRankIndex(-1);
    if (gameId) {
      setSearchParams({ game: gameId });
    } else {
      setSearchParams({});
    }
  };

  const toggleSoftSkillFilter = (skill: SoftSkill) => {
    setSelectedSoftSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const clearAllFilters = () => {
    setQuery('');
    setSelectedGame('');
    setSelectedRole('');
    setMinRankIndex(-1);
    setSelectedRegion('');
    setSelectedLanguage('');
    setSelectedAvailability('');
    setSelectedSoftSkills([]);
    setVerifiedOnly(false);
    setMinWinrate(0);
    setMinKda(0);
    setSearchParams({});
  };

  const filteredPlayers = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = state.players.filter((p) => {
      if (q) {
        const haystack = [
          p.handle,
          p.displayName,
          p.bio,
          p.playstyle,
          p.primaryRole,
          p.countryName,
          GAME_MAP[p.primaryGameId]?.name ?? '',
          ...p.achievements.map((a) => `${a.event} ${a.team}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (selectedGame) {
        const matchesGame =
          p.primaryGameId === selectedGame || p.secondaryGameIds.includes(selectedGame);
        if (!matchesGame) return false;
      }

      if (selectedRole) {
        const matchesRole = p.primaryRole === selectedRole || p.secondaryRole === selectedRole;
        if (!matchesRole) return false;
      }

      if (selectedGame && minRankIndex >= 0) {
        if (p.primaryGameId === selectedGame && p.stats.rankIndex < minRankIndex) return false;
      }

      if (selectedRegion && p.region !== selectedRegion) return false;
      if (selectedLanguage && !p.languages.includes(selectedLanguage)) return false;
      if (selectedAvailability && p.availability !== selectedAvailability) return false;

      if (selectedSoftSkills.length > 0) {
        const hasAll = selectedSoftSkills.every((sk) => (p.endorsements[sk] ?? 0) > 0);
        if (!hasAll) return false;
      }

      if (verifiedOnly && !p.verifiedApi) return false;
      if (minWinrate > 0 && p.stats.winrate < minWinrate) return false;
      if (minKda > 0 && p.stats.kda < minKda) return false;

      return true;
    });

    const totalEndorsements = (p: (typeof list)[number]) =>
      Object.values(p.endorsements).reduce((s, v) => s + (v ?? 0), 0);

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'winrate':
          return b.stats.winrate - a.stats.winrate;
        case 'endorsed':
          return totalEndorsements(b) - totalEndorsements(a);
        case 'kda':
          return b.stats.kda - a.stats.kda;
        case 'recent':
          return a.lastActiveHoursAgo - b.lastActiveHoursAgo;
        case 'best_match':
        default: {
          const scoreA =
            (a.verifiedApi ? 25 : 0) +
            a.stats.winrate * 0.5 +
            totalEndorsements(a) * 0.4 +
            (a.availability === 'LFT - Looking for Team' ? 12 : 0);
          const scoreB =
            (b.verifiedApi ? 25 : 0) +
            b.stats.winrate * 0.5 +
            totalEndorsements(b) * 0.4 +
            (b.availability === 'LFT - Looking for Team' ? 12 : 0);
          return scoreB - scoreA;
        }
      }
    });
  }, [
    state.players,
    query,
    selectedGame,
    selectedRole,
    minRankIndex,
    selectedRegion,
    selectedLanguage,
    selectedAvailability,
    selectedSoftSkills,
    verifiedOnly,
    minWinrate,
    minKda,
    sortBy,
  ]);

  // Active filter chips
  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (query.trim()) activeChips.push({ label: `Search: "${query.trim()}"`, onRemove: () => setQuery('') });
  if (selectedGame && activeGameConfig) {
    activeChips.push({
      label: `Game: ${activeGameConfig.abbr}`,
      onRemove: () => handleGameChange(''),
    });
  }
  if (selectedRole) {
    activeChips.push({ label: `Role: ${selectedRole}`, onRemove: () => setSelectedRole('') });
  }
  if (activeGameConfig && minRankIndex >= 0) {
    activeChips.push({
      label: `Min Rank: ${activeGameConfig.ranks[minRankIndex]}`,
      onRemove: () => setMinRankIndex(-1),
    });
  }
  if (selectedRegion) {
    activeChips.push({ label: `Region: ${selectedRegion}`, onRemove: () => setSelectedRegion('') });
  }
  if (selectedLanguage) {
    activeChips.push({
      label: `Lang: ${selectedLanguage}`,
      onRemove: () => setSelectedLanguage(''),
    });
  }
  if (selectedAvailability) {
    activeChips.push({
      label: `Status: ${selectedAvailability}`,
      onRemove: () => setSelectedAvailability(''),
    });
  }
  selectedSoftSkills.forEach((sk) =>
    activeChips.push({
      label: `Skill: ${sk}`,
      onRemove: () => toggleSoftSkillFilter(sk),
    })
  );
  if (verifiedOnly) {
    activeChips.push({ label: 'Verified API Only', onRemove: () => setVerifiedOnly(false) });
  }
  if (minWinrate > 0) {
    activeChips.push({ label: `Winrate ≥ ${minWinrate}%`, onRemove: () => setMinWinrate(0) });
  }
  if (minKda > 0) {
    activeChips.push({
      label: `Rating/KDA ≥ ${minKda.toFixed(1)}`,
      onRemove: () => setMinKda(0),
    });
  }

  const comparedPlayers = state.players.filter((p) => compareIds.includes(p.id));
  const isScout = state.role === 'scout';

  const filterPanelContent = (
    <div className="space-y-5">
      {/* Game */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
          Game Title (20)
        </label>
        <select
          value={selectedGame}
          onChange={(e) => handleGameChange(e.target.value)}
          className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:border-accent text-xs text-text-primary"
        >
          <option value="">All 20 Competitive Titles</option>
          {GAMES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.abbr})
            </option>
          ))}
        </select>
      </div>

      {/* Role (dynamic per game) */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
          Role / Position
        </label>
        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          disabled={!activeGameConfig}
          className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:border-accent disabled:opacity-50 text-xs text-text-primary"
        >
          <option value="">
            {activeGameConfig
              ? `Any ${activeGameConfig.abbr} Role`
              : 'Select a game first'}
          </option>
          {activeGameConfig?.roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Minimum Rank (dynamic per game) */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
          Minimum Rank Tier
        </label>
        <select
          value={minRankIndex}
          onChange={(e) => setMinRankIndex(Number(e.target.value))}
          disabled={!activeGameConfig}
          className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:border-accent disabled:opacity-50 text-xs text-text-primary"
        >
          <option value={-1}>
            {activeGameConfig ? 'Any Rank Tier' : 'Select a game first'}
          </option>
          {activeGameConfig?.ranks.map((rk, idx) => (
            <option key={rk} value={idx}>
              {rk} &amp; up
            </option>
          ))}
        </select>
      </div>

      {/* Region & Language */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
            Region
          </label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value as Region | '')}
            className="w-full px-2.5 py-2 rounded-md bg-bg border border-border text-xs text-text-primary"
          >
            <option value="">All</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
            Language
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full px-2.5 py-2 rounded-md bg-bg border border-border text-xs text-text-primary"
          >
            <option value="">Any</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-1.5">
          Availability Status
        </label>
        <select
          value={selectedAvailability}
          onChange={(e) => setSelectedAvailability(e.target.value as AvailabilityStatus | '')}
          className="w-full px-3 py-2 rounded-md bg-bg border border-border text-xs text-text-primary"
        >
          <option value="">Any Status</option>
          {AVAILABILITY_OPTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Verified Only Toggle */}
      <div className="flex items-center justify-between py-2 px-3 rounded-md bg-bg border border-border">
        <span className="text-xs text-text-primary font-medium">Verified API Stats Only</span>
        <button
          type="button"
          role="switch"
          aria-checked={verifiedOnly}
          onClick={() => setVerifiedOnly((v) => !v)}
          className={`w-9 h-5 rounded-full transition-colors relative ${
            verifiedOnly ? 'bg-accent' : 'bg-border'
          }`}
        >
          <span
            className={`block w-3.5 h-3.5 rounded-full bg-bg transition-transform absolute top-0.5 ${
              verifiedOnly ? 'translate-x-4' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Min Winrate Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-text-muted">
            Min Winrate
          </span>
          <span className="font-mono-num text-accent font-medium">
            {minWinrate > 0 ? `${minWinrate}%+` : 'Any'}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={70}
          step={5}
          value={minWinrate}
          onChange={(e) => setMinWinrate(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Min KDA / Performance Rating Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-text-muted">
            Min KDA / Rating
          </span>
          <span className="font-mono-num text-accent font-medium">
            {minKda > 0 ? `${minKda.toFixed(1)}+` : 'Any'}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={5}
          step={0.2}
          value={minKda}
          onChange={(e) => setMinKda(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Soft-Skill Multi-select */}
      <div>
        <p className="text-[11px] uppercase tracking-wider font-semibold text-text-muted mb-2">
          Teammate Soft-Skills
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SOFT_SKILLS.map((skill) => {
            const active = selectedSoftSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSoftSkillFilter(skill)}
                className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                  active
                    ? 'bg-accent/15 border-accent/40 text-accent font-medium'
                    : 'bg-bg border-border hover:border-border-hover text-text-secondary'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
            Talent Discovery Database
          </p>
          <h1 className="text-2xl font-semibold text-text-primary mt-1">
            Scout Competitive Players
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Filter verified stats, soft-skill endorsements, and availability across 20 esports
            titles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isScout && (
            <>
              <button
                type="button"
                onClick={() => setShortlistOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border hover:border-border-hover bg-surface text-xs font-medium text-text-primary transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-accent" />
                Shortlist
                <span className="px-1.5 py-0.2 rounded-full bg-accent/15 text-accent font-mono-num text-[11px]">
                  {state.shortlistedIds.length}
                </span>
              </button>
              <button
                type="button"
                disabled={compareIds.length < 2}
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-bg text-xs font-semibold transition-colors"
              >
                <Scale className="w-3.5 h-3.5" />
                Compare ({compareIds.length}/3)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="mt-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-surface border border-border rounded-lg p-4 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
              Filters
            </span>
            <span className="text-[11px] font-mono-num text-text-muted">
              {filteredPlayers.length} / {state.players.length}
            </span>
          </div>
          {filterPanelContent}
        </aside>

        {/* Right Content Column */}
        <div className="flex-1 min-w-0 w-full">
          {/* Top Search, Sort & View Controls */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by handle, name, achievement, or playstyle..."
                className="w-full pl-9 pr-8 py-2 rounded-md bg-surface border border-border focus:border-accent text-sm text-text-primary placeholder:text-text-muted"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-surface border border-border text-xs font-medium text-text-primary"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
                Filters
                {activeChips.length > 0 && (
                  <span className="px-1.5 rounded-full bg-accent/15 text-accent font-mono-num">
                    {activeChips.length}
                  </span>
                )}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort players"
                className="px-3 py-2 rounded-md bg-surface border border-border text-xs text-text-primary"
              >
                <option value="best_match">Sort: Best Match</option>
                <option value="winrate">Sort: Highest Winrate</option>
                <option value="endorsed">Sort: Most Endorsed</option>
                <option value="kda">Sort: Highest KDA / Rating</option>
                <option value="recent">Sort: Recently Active</option>
              </select>

              {/* Grid vs Table Toggle */}
              <div className="inline-flex rounded-md bg-surface border border-border p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-elevated text-accent'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Compact table view"
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'table'
                      ? 'bg-elevated text-accent'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <Table2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip) => (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 border border-accent/30 text-[11px] text-accent"
                >
                  {chip.label}
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label}`}
                    className="hover:text-text-primary"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] text-text-muted hover:text-text-primary px-1.5 underline underline-offset-2"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Result Count */}
          <div className="mt-4 mb-3 flex items-center justify-between text-xs text-text-secondary">
            <span>
              Showing <strong className="font-mono-num text-text-primary">{filteredPlayers.length}</strong>{' '}
              {filteredPlayers.length === 1 ? 'player' : 'players'}
            </span>
            {!isScout && (
              <span className="text-[11px] text-text-muted">
                Switch to <span className="text-accent">Scout View</span> in the navbar to
                shortlist, compare &amp; invite players.
              </span>
            )}
          </div>

          {/* Empty State */}
          {filteredPlayers.length === 0 ? (
            <div className="py-16 px-6 text-center bg-surface border border-border rounded-lg">
              <Search className="w-8 h-8 text-text-muted mx-auto mb-3 opacity-60" />
              <h3 className="text-sm font-semibold text-text-primary">
                No players match your current filters
              </h3>
              <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
                Try broadening your rank tier, lowering the minimum winrate threshold, or removing
                a soft-skill tag.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPlayers.map((player) => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  showCompareToggle
                  onInvite={(id) => setInvitePlayerId(id)}
                />
              ))}
            </div>
          ) : (
            /* Compact Scout Table View */
            <div className="bg-surface border border-border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-bg/60 text-[11px] uppercase tracking-wider text-text-muted">
                      <th className="py-2.5 px-3 font-semibold">Player</th>
                      <th className="py-2.5 px-3 font-semibold">Game / Role</th>
                      <th className="py-2.5 px-3 font-semibold">Rank</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Rating</th>
                      <th className="py-2.5 px-3 font-semibold text-right">WR %</th>
                      <th className="py-2.5 px-3 font-semibold">Region</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    {filteredPlayers.map((p) => {
                      const game = GAME_MAP[p.primaryGameId];
                      const isShortlisted = state.shortlistedIds.includes(p.id);
                      const isCompared = compareIds.includes(p.id);
                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-elevated/70 transition-colors duration-100"
                        >
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <Avatar
                                name={p.displayName}
                                handle={p.handle}
                                color={p.avatarColor}
                                imageUrl={p.customAvatarUrl}
                                size="xs"
                              />
                              <div className="min-w-0">
                                <Link
                                  to={`/players/${p.handle}`}
                                  className="font-semibold text-text-primary hover:text-accent inline-flex items-center gap-1"
                                >
                                  {p.handle}
                                  {p.verifiedApi && (
                                    <CheckCircle2 className="w-3 h-3 text-status-verified" />
                                  )}
                                </Link>
                                <p className="text-[11px] text-text-muted truncate">
                                  {p.displayName}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="font-mono-num text-text-primary font-medium">
                              {game?.abbr}
                            </span>
                            <span className="text-text-muted"> · {p.primaryRole}</span>
                          </td>
                          <td className="py-2.5 px-3 font-mono-num text-text-secondary whitespace-nowrap">
                            {p.stats.currentRank}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-accent whitespace-nowrap">
                            {p.stats.kdaLabel}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono-num text-text-primary whitespace-nowrap">
                            {p.stats.winrate}%
                          </td>
                          <td className="py-2.5 px-3 font-mono-num text-text-secondary whitespace-nowrap">
                            {p.region} · {p.countryCode}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] border ${
                                p.availability === 'LFT - Looking for Team'
                                  ? 'text-status-verified bg-status-verified/10 border-status-verified/25'
                                  : p.availability === 'Open to Offers'
                                  ? 'text-accent bg-accent/10 border-accent/30'
                                  : 'text-text-muted bg-bg border-border'
                              }`}
                            >
                              {p.availability === 'LFT - Looking for Team' ? 'LFT' : p.availability}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                to={`/cv/${p.handle}`}
                                title="Open CV"
                                className="p-1.5 rounded border border-border hover:border-border-hover text-text-secondary hover:text-text-primary"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </Link>
                              {isScout && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => toggleCompare(p.id)}
                                    title="Compare"
                                    className={`p-1.5 rounded border ${
                                      isCompared
                                        ? 'border-accent/40 bg-accent/15 text-accent'
                                        : 'border-border text-text-muted hover:text-text-primary'
                                    }`}
                                  >
                                    <Scale className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleShortlist(p.id)}
                                    title="Shortlist"
                                    className={`p-1.5 rounded border ${
                                      isShortlisted
                                        ? 'border-accent/40 bg-accent/15 text-accent'
                                        : 'border-border text-text-muted hover:text-text-primary'
                                    }`}
                                  >
                                    <Bookmark
                                      className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-current' : ''}`}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setInvitePlayerId(p.id)}
                                    title="Invite to Tryout"
                                    className="p-1.5 rounded bg-accent hover:bg-accent-hover text-bg"
                                  >
                                    <CalendarPlus className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter players"
          className="fixed inset-0 z-50 flex bg-black/75 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="w-80 max-w-[85vw] bg-surface border-r border-border h-full flex flex-col">
            <div className="px-4 py-3.5 border-b border-border flex items-center justify-between">
              <span className="text-sm font-semibold text-text-primary">Filter Players</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanelContent}</div>
            <div className="p-4 border-t border-border">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2 rounded-md bg-accent text-bg text-xs font-semibold"
              >
                Show {filteredPlayers.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      <ShortlistDrawer
        open={shortlistOpen}
        onClose={() => setShortlistOpen(false)}
        onOpenCompare={() => setCompareOpen(true)}
        onInvite={(id) => setInvitePlayerId(id)}
      />

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        players={comparedPlayers}
        onRemovePlayer={(id) => toggleCompare(id)}
        onInvite={(id) => setInvitePlayerId(id)}
      />

      <TryoutInviteModal
        open={Boolean(invitePlayerId)}
        onClose={() => setInvitePlayerId(null)}
        defaultPlayerId={invitePlayerId ?? undefined}
      />
    </div>
  );
};
