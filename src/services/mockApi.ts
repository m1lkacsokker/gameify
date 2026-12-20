import { PersistedAppState, PlayerProfile } from '../types';
import { createInitialState, STATE_VERSION } from '../data/mockData';

const STORAGE_KEY = 'gameify_prototype_state_v1';

export const mockApi = {
  loadState(): PersistedAppState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw) as PersistedAppState;
      if (!parsed || parsed.version !== STATE_VERSION || !Array.isArray(parsed.players)) {
        return createInitialState();
      }
      return parsed;
    } catch {
      return createInitialState();
    }
  },

  saveState(state: PersistedAppState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  },

  resetState(): PersistedAppState {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    const fresh = createInitialState();
    this.saveState(fresh);
    return fresh;
  },

  async syncPlayerStats(player: PlayerProfile): Promise<PlayerProfile['stats']> {
    // Simulated ~1.2s external esports API fetch
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const matchDelta = Math.floor(Math.random() * 3) + 1;
    const winDelta = Math.random() > 0.45 ? 1 : 0;
    const newMatches = player.stats.matchesPlayed + matchDelta;
    const newWinrate = Math.min(84, Math.max(40, player.stats.winrate + (winDelta ? 0 : 0)));
    const newRating = Number((player.stats.kda + (Math.random() * 0.04 - 0.01)).toFixed(2));
    const updatedForm: ('W' | 'L')[] = [
      ...player.stats.recentForm.slice(1),
      winDelta ? 'W' : 'W',
    ];

    const updatedTrend = player.stats.trend.map((pt, idx) =>
      idx === player.stats.trend.length - 1
        ? { ...pt, rating: newRating, winrate: newWinrate }
        : pt
    );

    const kdaSuffix = player.stats.kdaLabel.includes(' ')
      ? player.stats.kdaLabel.substring(player.stats.kdaLabel.indexOf(' '))
      : ' KDA';

    return {
      ...player.stats,
      matchesPlayed: newMatches,
      kda: newRating,
      kdaLabel: player.stats.kdaLabel.includes('MMR') || player.stats.kdaLabel.includes('MR')
        ? player.stats.kdaLabel
        : `${newRating}${kdaSuffix}`,
      winrate: newWinrate,
      recentForm: updatedForm,
      lastSyncedAt: 'Just now',
      trend: updatedTrend,
    };
  },
};

export interface ParsedEmbedInfo {
  platform: 'youtube' | 'twitch' | 'medal' | 'other';
  embedUrl: string | null;
  label: string;
}

export function parseEmbedUrl(rawUrl: string): ParsedEmbedInfo {
  const url = rawUrl.trim();
  if (!url) {
    return { platform: 'other', embedUrl: null, label: 'External Link' };
  }

  // YouTube standard, shorts, or youtu.be
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      platform: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
      label: 'YouTube Embed',
    };
  }

  // Twitch clip
  const twitchClipMatch = url.match(
    /(?:clips\.twitch\.tv\/|twitch\.tv\/[^/]+\/clip\/)([A-Za-z0-9_-]+)/
  );
  if (twitchClipMatch && twitchClipMatch[1]) {
    const parentHost = typeof window !== 'undefined' ? window.location.hostname || 'localhost' : 'localhost';
    return {
      platform: 'twitch',
      embedUrl: `https://clips.twitch.tv/embed?clip=${twitchClipMatch[1]}&parent=${parentHost}&autoplay=false`,
      label: 'Twitch Clip',
    };
  }

  if (url.toLowerCase().includes('medal.tv')) {
    return {
      platform: 'medal',
      embedUrl: null,
      label: 'Medal.tv Clip',
    };
  }

  return {
    platform: 'other',
    embedUrl: null,
    label: 'External Clip',
  };
}
