import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Send,
  CalendarPlus,
  Check,
  X,
  Clock,
  Sparkles,
  Calendar,
  MapPin,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAME_MAP } from '../data/games';
import { Avatar } from '../components/Avatar';
import { TryoutInviteModal } from '../components/TryoutInviteModal';
import { TryoutInvite } from '../types';

export const MessagesPage: React.FC = () => {
  const {
    state,
    sendChatMessage,
    simulatePartnerReply,
    markThreadRead,
    updateTryoutStatus,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialThreadId = searchParams.get('thread') || state.threads[0]?.id || '';
  const [activeThreadId, setActiveThreadId] = useState<string>(initialThreadId);
  const [draft, setDraft] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [rescheduleInput, setRescheduleInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paramThread = searchParams.get('thread');
    if (paramThread && state.threads.some((t) => t.id === paramThread)) {
      setActiveThreadId(paramThread);
    }
  }, [searchParams, state.threads]);

  const activeThread =
    state.threads.find((t) => t.id === activeThreadId) ?? state.threads[0];

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0) {
      markThreadRead(activeThread.id);
    }
  }, [activeThread, markThreadRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeThread?.messages.length]);

  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
    setSearchParams({ thread: id });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendChatMessage(activeThread.id, draft);
    setDraft('');
  };

  const statusPill = (status: TryoutInvite['status']) => {
    switch (status) {
      case 'Accepted':
        return 'bg-status-verified/15 text-status-verified border-status-verified/30';
      case 'Declined':
        return 'bg-status-declined/15 text-status-declined border-status-declined/30';
      case 'Reschedule Requested':
        return 'bg-status-pending/15 text-status-pending border-status-pending/30';
      default:
        return 'bg-accent/15 text-accent border-accent/35';
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
            Direct Recruitment Comms
          </p>
          <h1 className="text-xl font-semibold text-text-primary mt-0.5">
            Messages &amp; Tryout Threads
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Send Tryout Invite
        </button>
      </div>

      {/* Split Pane */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px] max-h-[78vh]">
        {/* Left: Conversation List */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-border flex flex-col max-h-60 lg:max-h-none overflow-y-auto">
          <div className="px-4 py-3 border-b border-border bg-bg/50 flex items-center justify-between">
            <span className="text-xs font-semibold text-text-primary">
              Conversations ({state.threads.length})
            </span>
            <span className="text-[11px] font-mono-num text-text-muted">
              {state.role === 'player' ? 'Player Inbox' : 'Scout Inbox'}
            </span>
          </div>

          <div className="divide-y divide-border">
            {state.threads.map((thread) => {
              const selected = activeThread?.id === thread.id;
              const game = GAME_MAP[thread.gameId];
              const lastMsg = thread.messages[thread.messages.length - 1];
              const player = state.players.find((p) => p.id === thread.playerId);
              const title =
                state.role === 'player'
                  ? thread.teamName
                  : `${thread.playerHandle} · ${thread.playerName}`;
              const subtitle =
                state.role === 'player'
                  ? `${thread.scoutName} · ${game?.abbr ?? thread.gameId}`
                  : `${thread.teamName} · ${game?.abbr ?? thread.gameId}`;

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleSelectThread(thread.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                    selected
                      ? 'bg-elevated border-l-2 border-l-accent'
                      : 'hover:bg-elevated/50 border-l-2 border-l-transparent'
                  }`}
                >
                  <Avatar
                    name={state.role === 'player' ? thread.teamName : thread.playerName}
                    handle={state.role === 'player' ? thread.teamName.slice(0, 2) : thread.playerHandle}
                    color={player?.avatarColor ?? '#B794F6'}
                    imageUrl={state.role === 'player' ? undefined : player?.customAvatarUrl}
                    size="sm"
                    square={state.role === 'player'}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text-primary truncate">
                        {title}
                      </span>
                      <span className="text-[10px] font-mono-num text-text-muted shrink-0">
                        {thread.lastMessageAt}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-secondary truncate mt-0.5">{subtitle}</p>
                    <p className="text-[11px] text-text-muted truncate mt-1">
                      {lastMsg ? lastMsg.text : 'No messages yet — start the conversation.'}
                    </p>
                  </div>
                  {thread.unreadCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Chat */}
        <section className="lg:col-span-8 flex flex-col min-h-0">
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="w-8 h-8 text-text-muted mb-3" />
              <p className="text-sm text-text-secondary">Select a thread to begin messaging.</p>
            </div>
          ) : (
            <>
              {/* Active Chat Header */}
              <div className="px-5 py-3.5 border-b border-border bg-bg/40 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-text-primary truncate">
                      {activeThread.playerName}{' '}
                      <span className="font-mono-num text-accent">@{activeThread.playerHandle}</span>
                    </h2>
                    <span className="text-text-muted">↔</span>
                    <span className="text-xs font-medium text-text-secondary truncate">
                      {activeThread.teamName} ({activeThread.scoutName})
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    {GAME_MAP[activeThread.gameId]?.name} · Persisted locally in demo state
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/players/${activeThread.playerHandle}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => simulatePartnerReply(activeThread.id)}
                    title="Trigger a realistic demo reply from the other side"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-accent/35 bg-accent/10 hover:bg-accent/15 text-xs text-accent font-medium transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Simulate Reply
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeThread.messages.length === 0 && (
                  <div className="py-12 text-center text-xs text-text-muted">
                    Start the conversation below or send a structured Tryout Invite.
                  </div>
                )}

                {activeThread.messages.map((msg) => {
                  const isMine =
                    (state.role === 'player' && msg.senderRole === 'player') ||
                    (state.role !== 'player' && msg.senderRole === 'scout');
                  const invite = msg.tryoutInviteId
                    ? state.tryouts.find((t) => t.id === msg.tryoutInviteId)
                    : undefined;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 text-[10px] text-text-muted mb-1 px-1">
                        <span className="font-medium text-text-secondary">{msg.senderName}</span>
                        <span className="font-mono-num">{msg.timestamp}</span>
                      </div>

                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed border ${
                          isMine
                            ? 'bg-accent/15 border-accent/35 text-text-primary'
                            : 'bg-bg border-border text-text-primary'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* Embedded Interactive Tryout Invite Card */}
                      {invite && (
                        <div className="mt-2 w-full max-w-md bg-bg border border-border-hover rounded-lg p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-mono-num uppercase tracking-wider text-accent font-semibold">
                                Tryout Invite · {GAME_MAP[invite.gameId]?.abbr ?? invite.gameId}
                              </span>
                              <h3 className="text-sm font-semibold text-text-primary mt-0.5">
                                {invite.format}
                              </h3>
                              <p className="text-[11px] text-text-secondary">
                                {invite.teamName} → @{invite.playerHandle}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${statusPill(
                                invite.status
                              )}`}
                            >
                              {invite.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 rounded-md bg-surface border border-border">
                            <div className="flex items-center gap-1.5 text-text-primary font-mono-num">
                              <Calendar className="w-3.5 h-3.5 text-accent shrink-0" />
                              {invite.date} · {invite.time} {invite.timezone}
                            </div>
                            <div className="flex items-center gap-1.5 text-text-secondary truncate">
                              <MapPin className="w-3.5 h-3.5 text-text-muted shrink-0" />
                              <span className="truncate">{invite.serverRegion}</span>
                            </div>
                          </div>

                          {invite.notes && (
                            <p className="text-xs text-text-secondary leading-relaxed">
                              {invite.notes}
                            </p>
                          )}

                          {invite.proposedNewTime && (
                            <p className="text-[11px] text-status-pending bg-status-pending/10 border border-status-pending/25 rounded px-2.5 py-1.5">
                              Proposed reschedule: {invite.proposedNewTime}
                            </p>
                          )}

                          {/* Interactive Status Actions */}
                          <div className="pt-2 border-t border-border flex flex-wrap items-center gap-2">
                            {invite.status !== 'Accepted' && (
                              <button
                                type="button"
                                onClick={() => updateTryoutStatus(invite.id, 'Accepted')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-status-verified/15 hover:bg-status-verified/25 border border-status-verified/35 text-status-verified text-xs font-semibold transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Accept
                              </button>
                            )}
                            {invite.status !== 'Declined' && (
                              <button
                                type="button"
                                onClick={() => updateTryoutStatus(invite.id, 'Declined')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-status-declined/10 hover:bg-status-declined/20 border border-status-declined/30 text-status-declined text-xs font-medium transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                Decline
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleTargetId(
                                  rescheduleTargetId === invite.id ? null : invite.id
                                );
                                setRescheduleInput(`${invite.date} at 20:30 ${invite.timezone}`);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary transition-colors"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              Propose New Time
                            </button>
                            <Link
                              to="/calendar"
                              className="ml-auto text-[11px] text-accent hover:text-accent-hover"
                            >
                              View Calendar →
                            </Link>
                          </div>

                          {rescheduleTargetId === invite.id && (
                            <div className="flex items-center gap-2 pt-1">
                              <input
                                type="text"
                                value={rescheduleInput}
                                onChange={(e) => setRescheduleInput(e.target.value)}
                                placeholder="e.g., Thursday 20:30 CET"
                                className="flex-1 px-2.5 py-1.5 rounded bg-surface border border-border text-xs text-text-primary"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  updateTryoutStatus(
                                    invite.id,
                                    'Reschedule Requested',
                                    rescheduleInput.trim()
                                  );
                                  setRescheduleTargetId(null);
                                }}
                                className="px-3 py-1.5 rounded bg-accent text-bg text-xs font-semibold"
                              >
                                Send
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="p-3.5 border-t border-border bg-bg/50 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${
                    state.role === 'player'
                      ? activeThread.scoutName
                      : activeThread.playerHandle
                  }...`}
                  className="flex-1 px-3.5 py-2 rounded-md bg-surface border border-border focus:border-accent text-sm text-text-primary placeholder:text-text-muted"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-40 text-bg text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </>
          )}
        </section>
      </div>

      <TryoutInviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        defaultPlayerId={activeThread?.playerId}
        onCreated={(tid) => handleSelectThread(tid)}
      />
    </div>
  );
};
