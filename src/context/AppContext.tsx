import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  PersistedAppState,
  DemoRole,
  PlayerProfile,
  HighlightClip,
  SoftSkill,
  TryoutInvite,
  TryoutStatus,
  ToastMessage,
  TeamRoleOpening,
} from '../types';
import { mockApi } from '../services/mockApi';
import { GAME_MAP } from '../data/games';

interface CreateTryoutInput {
  playerId: string;
  teamId?: string;
  gameId: string;
  date: string;
  time: string;
  timezone: string;
  serverRegion: string;
  format: string;
  notes: string;
  discordComms?: string;
}

interface AddClipInput {
  playerId: string;
  title: string;
  gameId: string;
  tag: HighlightClip['tag'];
  duration: string;
  description: string;
  sourceType: 'embed' | 'local';
  url: string;
  platform?: HighlightClip['platform'];
}

interface AppContextValue {
  state: PersistedAppState;
  currentPlayer: PlayerProfile;
  currentTeam: PersistedAppState['teams'][number];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  setRole: (role: DemoRole) => void;
  resetDemoData: () => void;

  // Player actions
  updatePlayerProfile: (playerId: string, patch: Partial<PlayerProfile>) => void;
  syncPlayerStats: (playerId: string) => Promise<void>;
  toggleEndorsement: (playerId: string, skill: SoftSkill) => void;

  // Clips
  addHighlightClip: (clip: AddClipInput) => HighlightClip;
  deleteHighlightClip: (clipId: string) => void;
  incrementClipViews: (clipId: string) => void;

  // Scout Shortlist & Notes
  toggleShortlist: (playerId: string) => void;
  setScoutNote: (playerId: string, note: string) => void;
  compareIds: string[];
  toggleCompare: (playerId: string) => void;
  clearCompare: () => void;

  // Messaging & Tryouts
  openOrCreateThread: (playerId: string, teamId?: string) => string;
  sendChatMessage: (threadId: string, text: string, overrideRole?: 'player' | 'scout') => void;
  simulatePartnerReply: (threadId: string) => void;
  markThreadRead: (threadId: string) => void;
  sendTryoutInvite: (input: CreateTryoutInput) => TryoutInvite;
  updateTryoutStatus: (tryoutId: string, status: TryoutStatus, proposedNewTime?: string) => void;

  // Team openings
  postRoleOpening: (teamId: string, opening: Omit<TeamRoleOpening, 'id' | 'postedAt'>) => void;
  removeRoleOpening: (teamId: string, openingId: string) => void;

  // Admin moderation
  resolveVerification: (requestId: string, decision: 'Approved' | 'Rejected') => void;
  resolveFlaggedClip: (reportId: string, decision: 'Kept' | 'Removed') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedAppState>(() => mockApi.loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    mockApi.saveState(state);
  }, [state]);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentPlayer = useMemo(
    () => state.players.find((p) => p.id === state.currentPlayerId) ?? state.players[0],
    [state.players, state.currentPlayerId]
  );

  const currentTeam = useMemo(
    () => state.teams.find((t) => t.id === state.currentTeamId) ?? state.teams[0],
    [state.teams, state.currentTeamId]
  );

  const setRole = useCallback(
    (role: DemoRole) => {
      setState((prev) => ({ ...prev, role }));
      const labels: Record<DemoRole, string> = {
        player: `Switched to Player View (${currentPlayer.handle})`,
        scout: `Switched to Scout View (${currentTeam.name})`,
        admin: 'Switched to Admin View (Moderation)',
      };
      addToast(labels[role], 'Navigation and available actions updated.');
    },
    [addToast, currentPlayer.handle, currentTeam.name]
  );

  const resetDemoData = useCallback(() => {
    const fresh = mockApi.resetState();
    setState(fresh);
    setCompareIds([]);
    addToast('Demo data restored', 'All profiles, messages, tryouts, and clips reset to defaults.', 'success');
  }, [addToast]);

  const updatePlayerProfile = useCallback(
    (playerId: string, patch: Partial<PlayerProfile>) => {
      setState((prev) => ({
        ...prev,
        players: prev.players.map((p) => (p.id === playerId ? { ...p, ...patch } : p)),
      }));
      addToast('Profile updated', 'Your changes have been saved locally.', 'success');
    },
    [addToast]
  );

  const syncPlayerStats = useCallback(
    async (playerId: string) => {
      const target = state.players.find((p) => p.id === playerId);
      if (!target) return;
      const updatedStats = await mockApi.syncPlayerStats(target);
      setState((prev) => ({
        ...prev,
        players: prev.players.map((p) =>
          p.id === playerId ? { ...p, stats: updatedStats, verifiedApi: true } : p
        ),
      }));
      addToast(`Synced with ${target.apiSource} API — Just now`, `Updated ${updatedStats.matchesPlayed} verified matches.`, 'success');
    },
    [state.players, addToast]
  );

  const toggleEndorsement = useCallback(
    (playerId: string, skill: SoftSkill) => {
      let added = false;
      setState((prev) => {
        const currentSkills = prev.myEndorsements[playerId] ?? [];
        const hasSkill = currentSkills.includes(skill);
        added = !hasSkill;
        const nextSkills = hasSkill
          ? currentSkills.filter((s) => s !== skill)
          : [...currentSkills, skill];

        return {
          ...prev,
          myEndorsements: {
            ...prev.myEndorsements,
            [playerId]: nextSkills,
          },
          players: prev.players.map((p) => {
            if (p.id !== playerId) return p;
            const prevCount = p.endorsements[skill] ?? 0;
            return {
              ...p,
              endorsements: {
                ...p.endorsements,
                [skill]: Math.max(0, prevCount + (hasSkill ? -1 : 1)),
              },
            };
          }),
        };
      });
      addToast(
        added ? `Endorsed "${skill}"` : `Removed "${skill}" endorsement`,
        undefined,
        added ? 'success' : 'default'
      );
    },
    [addToast]
  );

  const addHighlightClip = useCallback(
    (input: AddClipInput): HighlightClip => {
      const game = GAME_MAP[input.gameId];
      const newClip: HighlightClip = {
        ...input,
        id: `c-${Date.now()}`,
        views: 1,
        createdAt: new Date().toISOString().slice(0, 10),
        accentHue: game?.accentColor ?? '#B794F6',
      };
      setState((prev) => ({
        ...prev,
        clips: [newClip, ...prev.clips],
      }));
      addToast(
        'Highlight clip added',
        input.sourceType === 'local'
          ? 'Local demo preview ready to play.'
          : 'Clip published to highlight reel.',
        'success'
      );
      return newClip;
    },
    [addToast]
  );

  const deleteHighlightClip = useCallback(
    (clipId: string) => {
      setState((prev) => ({
        ...prev,
        clips: prev.clips.filter((c) => c.id !== clipId),
      }));
      addToast('Highlight removed');
    },
    [addToast]
  );

  const incrementClipViews = useCallback((clipId: string) => {
    setState((prev) => ({
      ...prev,
      clips: prev.clips.map((c) => (c.id === clipId ? { ...c, views: c.views + 1 } : c)),
    }));
  }, []);

  const toggleShortlist = useCallback(
    (playerId: string) => {
      const player = state.players.find((p) => p.id === playerId);
      const exists = state.shortlistedIds.includes(playerId);
      setState((prev) => ({
        ...prev,
        shortlistedIds: exists
          ? prev.shortlistedIds.filter((id) => id !== playerId)
          : [playerId, ...prev.shortlistedIds],
      }));
      if (exists) {
        setCompareIds((prev) => prev.filter((id) => id !== playerId));
      }
      addToast(
        exists
          ? `Removed ${player?.handle ?? 'player'} from shortlist`
          : `Shortlisted ${player?.handle ?? 'player'}`,
        exists ? undefined : 'Open the Shortlist drawer to add notes or compare.',
        exists ? 'default' : 'success'
      );
    },
    [state.players, state.shortlistedIds, addToast]
  );

  const setScoutNote = useCallback((playerId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      scoutNotes: {
        ...prev.scoutNotes,
        [playerId]: note,
      },
    }));
  }, []);

  const toggleCompare = useCallback(
    (playerId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(playerId)) return prev.filter((id) => id !== playerId);
        if (prev.length >= 3) {
          addToast('Compare limit reached', 'You can compare up to 3 players side-by-side.', 'warning');
          return prev;
        }
        return [...prev, playerId];
      });
    },
    [addToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const openOrCreateThread = useCallback(
    (playerId: string, teamId?: string): string => {
      const targetTeamId = teamId ?? state.currentTeamId;
      const existing = state.threads.find(
        (t) => t.playerId === playerId && t.teamId === targetTeamId
      );
      if (existing) return existing.id;

      const player = state.players.find((p) => p.id === playerId);
      const team = state.teams.find((t) => t.id === targetTeamId) ?? currentTeam;
      const newId = `th-${Date.now()}`;
      const newThread = {
        id: newId,
        playerId,
        playerHandle: player?.handle ?? 'player',
        playerName: player?.displayName ?? 'Player',
        teamId: team.id,
        teamName: team.name,
        scoutName: team.scoutName,
        gameId: player?.primaryGameId ?? team.primaryGameId,
        unreadCount: 0,
        lastMessageAt: 'Just now',
        messages: [],
      };
      setState((prev) => ({
        ...prev,
        threads: [newThread, ...prev.threads],
      }));
      return newId;
    },
    [state.threads, state.players, state.teams, state.currentTeamId, currentTeam]
  );

  const sendChatMessage = useCallback(
    (threadId: string, text: string, overrideRole?: 'player' | 'scout') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const senderRole: 'player' | 'scout' =
        overrideRole ?? (state.role === 'player' ? 'player' : 'scout');

      setState((prev) => {
        const thread = prev.threads.find((t) => t.id === threadId);
        if (!thread) return prev;
        const senderName =
          senderRole === 'player'
            ? `${thread.playerName} "${thread.playerHandle}"`
            : `${thread.scoutName} · ${thread.teamName}`;

        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const msg = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          senderRole,
          senderName,
          text: trimmed,
          timestamp: `Today · ${nowStr}`,
        };

        return {
          ...prev,
          threads: prev.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  lastMessageAt: 'Just now',
                  messages: [...t.messages, msg],
                }
              : t
          ),
        };
      });
    },
    [state.role]
  );

  const simulatePartnerReply = useCallback(
    (threadId: string) => {
      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) return;
      const partnerRole: 'player' | 'scout' = state.role === 'player' ? 'scout' : 'player';
      const replies =
        partnerRole === 'scout'
          ? [
              'Sounds good — I’ll share the private server connect string 15 minutes before start.',
              'Great, our coach reviewed your recent VOD and wants to test two map defaults.',
              'Appreciate the quick turnaround. See you in Discord voice before the block.',
            ]
          : [
              'Works for me! I’ll warm up 20 mins ahead and join the Discord lobby early.',
              'Thanks for the details — happy to run whatever comp or map pool you prefer.',
              'Confirmed! Let me know if you want me to send my latest match demo beforehand.',
            ];
      const text = replies[thread.messages.length % replies.length];
      sendChatMessage(threadId, text, partnerRole);
      addToast('New message received', `${partnerRole === 'scout' ? thread.scoutName : thread.playerHandle} replied.`);
    },
    [state.threads, state.role, sendChatMessage, addToast]
  );

  const markThreadRead = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId && t.unreadCount > 0 ? { ...t, unreadCount: 0 } : t
      ),
    }));
  }, []);

  const sendTryoutInvite = useCallback(
    (input: CreateTryoutInput): TryoutInvite => {
      const player = state.players.find((p) => p.id === input.playerId);
      const team = state.teams.find((t) => t.id === (input.teamId ?? state.currentTeamId)) ?? currentTeam;
      const existingThread = state.threads.find(
        (t) => t.playerId === input.playerId && t.teamId === team.id
      );
      const threadId = existingThread ? existingThread.id : `th-${Date.now()}`;
      const tryoutId = `tr-${Date.now()}`;

      const invite: TryoutInvite = {
        id: tryoutId,
        threadId,
        playerId: input.playerId,
        playerHandle: player?.handle ?? 'player',
        playerName: player?.displayName ?? 'Player',
        teamId: team.id,
        teamName: team.name,
        gameId: input.gameId,
        date: input.date,
        time: input.time,
        timezone: input.timezone,
        serverRegion: input.serverRegion,
        format: input.format,
        notes: input.notes,
        status: 'Pending',
        discordComms: input.discordComms || `${team.discordHandle} · #tryout-lobby`,
      };

      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const msg = {
        id: `msg-${Date.now()}`,
        senderRole: 'scout' as const,
        senderName: `${team.scoutName} · ${team.name}`,
        text: `Sent a tryout invite for ${input.format} on ${input.date} at ${input.time} ${input.timezone}.`,
        timestamp: `Today · ${nowStr}`,
        tryoutInviteId: tryoutId,
      };

      setState((prev) => {
        const hasThread = prev.threads.some((t) => t.id === threadId);
        const nextThreads = hasThread
          ? prev.threads.map((t) =>
              t.id === threadId
                ? { ...t, lastMessageAt: 'Just now', messages: [...t.messages, msg] }
                : t
            )
          : [
              {
                id: threadId,
                playerId: input.playerId,
                playerHandle: player?.handle ?? 'player',
                playerName: player?.displayName ?? 'Player',
                teamId: team.id,
                teamName: team.name,
                scoutName: team.scoutName,
                gameId: input.gameId,
                unreadCount: 0,
                lastMessageAt: 'Just now',
                messages: [msg],
              },
              ...prev.threads,
            ];

        return {
          ...prev,
          tryouts: [invite, ...prev.tryouts],
          threads: nextThreads,
        };
      });

      addToast(
        'Tryout invite sent',
        `Scheduled with ${player?.handle ?? 'player'} for ${input.date} · ${input.time} ${input.timezone}`,
        'success'
      );
      return invite;
    },
    [state.players, state.teams, state.threads, state.currentTeamId, currentTeam, addToast]
  );

  const updateTryoutStatus = useCallback(
    (tryoutId: string, status: TryoutStatus, proposedNewTime?: string) => {
      const target = state.tryouts.find((t) => t.id === tryoutId);
      setState((prev) => {
        const nextTryouts = prev.tryouts.map((t) =>
          t.id === tryoutId
            ? {
                ...t,
                status,
                proposedNewTime: proposedNewTime ?? t.proposedNewTime,
              }
            : t
        );

        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const statusText =
          status === 'Accepted'
            ? `Accepted the tryout invite for ${target?.date} at ${target?.time} ${target?.timezone}. Added to calendar.`
            : status === 'Declined'
            ? 'Declined the tryout invite.'
            : `Requested a reschedule: ${proposedNewTime || 'Proposed alternative slot'}.`;

        const nextThreads = target
          ? prev.threads.map((th) =>
              th.id === target.threadId
                ? {
                    ...th,
                    lastMessageAt: 'Just now',
                    messages: [
                      ...th.messages,
                      {
                        id: `msg-${Date.now()}`,
                        senderRole: 'player' as const,
                        senderName: `${target.playerName} "${target.playerHandle}"`,
                        text: statusText,
                        timestamp: `Today · ${nowStr}`,
                      },
                    ],
                  }
                : th
            )
          : prev.threads;

        return {
          ...prev,
          tryouts: nextTryouts,
          threads: nextThreads,
        };
      });

      addToast(
        `Tryout ${status.toLowerCase()}`,
        'Tryout Calendar and chat thread synced automatically.',
        status === 'Accepted' ? 'success' : status === 'Declined' ? 'warning' : 'default'
      );
    },
    [state.tryouts, addToast]
  );

  const postRoleOpening = useCallback(
    (teamId: string, opening: Omit<TeamRoleOpening, 'id' | 'postedAt'>) => {
      const newOpening: TeamRoleOpening = {
        ...opening,
        id: `op-${Date.now()}`,
        postedAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId ? { ...t, openings: [newOpening, ...t.openings] } : t
        ),
      }));
      addToast('Role opening posted', `${opening.role} (${GAME_MAP[opening.gameId]?.abbr ?? opening.gameId}) is now live.`, 'success');
    },
    [addToast]
  );

  const removeRoleOpening = useCallback(
    (teamId: string, openingId: string) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? { ...t, openings: t.openings.filter((o) => o.id !== openingId) }
            : t
        ),
      }));
      addToast('Role opening closed');
    },
    [addToast]
  );

  const resolveVerification = useCallback(
    (requestId: string, decision: 'Approved' | 'Rejected') => {
      const req = state.verificationRequests.find((r) => r.id === requestId);
      setState((prev) => ({
        ...prev,
        verificationRequests: prev.verificationRequests.map((r) =>
          r.id === requestId ? { ...r, status: decision } : r
        ),
        players:
          req && decision === 'Approved'
            ? prev.players.map((p) =>
                p.id === req.playerId
                  ? {
                      ...p,
                      verifiedApi: true,
                      stats: { ...p.stats, lastSyncedAt: 'Verified just now' },
                    }
                  : p
              )
            : prev.players,
      }));
      addToast(
        `Verification ${decision.toLowerCase()}`,
        req ? `${req.playerHandle} (${req.apiSource})` : undefined,
        decision === 'Approved' ? 'success' : 'warning'
      );
    },
    [state.verificationRequests, addToast]
  );

  const resolveFlaggedClip = useCallback(
    (reportId: string, decision: 'Kept' | 'Removed') => {
      const report = state.flaggedClips.find((f) => f.id === reportId);
      setState((prev) => ({
        ...prev,
        flaggedClips: prev.flaggedClips.map((f) =>
          f.id === reportId ? { ...f, status: decision } : f
        ),
        clips:
          report && decision === 'Removed'
            ? prev.clips.filter((c) => c.id !== report.clipId)
            : prev.clips,
      }));
      addToast(
        decision === 'Removed' ? 'Flagged clip removed' : 'Report dismissed — clip kept',
        report?.clipTitle,
        decision === 'Removed' ? 'warning' : 'success'
      );
    },
    [state.flaggedClips, addToast]
  );

  const value: AppContextValue = {
    state,
    currentPlayer,
    currentTeam,
    toasts,
    dismissToast,
    addToast,
    setRole,
    resetDemoData,
    updatePlayerProfile,
    syncPlayerStats,
    toggleEndorsement,
    addHighlightClip,
    deleteHighlightClip,
    incrementClipViews,
    toggleShortlist,
    setScoutNote,
    compareIds,
    toggleCompare,
    clearCompare,
    openOrCreateThread,
    sendChatMessage,
    simulatePartnerReply,
    markThreadRead,
    sendTryoutInvite,
    updateTryoutStatus,
    postRoleOpening,
    removeRoleOpening,
    resolveVerification,
    resolveFlaggedClip,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
