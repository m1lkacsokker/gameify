import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  X,
  Check,
  Clock,
  MessageSquare,
  MapPin,
  Headphones,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAME_MAP } from '../data/games';
import { TryoutInvite } from '../types';
import { Avatar } from '../components/Avatar';
import { TryoutInviteModal } from '../components/TryoutInviteModal';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarPage: React.FC = () => {
  const { state, updateTryoutStatus } = useApp();
  const navigate = useNavigate();

  const [view, setView] = useState<'month' | 'list'>('month');
  const [cursorDate, setCursorDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const monthLabel = cursorDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Build Monday-first calendar cells
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0

    const cells: { dateStr: string; dayNum: number; inMonth: boolean }[] = [];

    // Leading days from prev month
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      cells.push({
        dateStr: toIso(d),
        dayNum: d.getDate(),
        inMonth: false,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({
        dateStr: toIso(d),
        dayNum: day,
        inMonth: true,
      });
    }

    // Trailing days to fill 35 or 42 cells
    const totalNeeded = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalNeeded) {
      const d = new Date(year, month + 1, nextDay++);
      cells.push({
        dateStr: toIso(d),
        dayNum: d.getDate(),
        inMonth: false,
      });
    }
    return cells;
  }, [year, month]);

  const todayStr = toIso(new Date());

  const eventsByDate = useMemo(() => {
    const map: Record<string, TryoutInvite[]> = {};
    state.tryouts.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [state.tryouts]);

  const sortedEvents = useMemo(
    () =>
      [...state.tryouts].sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      ),
    [state.tryouts]
  );

  const selectedEvent = selectedEventId
    ? state.tryouts.find((t) => t.id === selectedEventId) ?? null
    : null;

  const statusColor = (status: TryoutInvite['status']) => {
    if (status === 'Accepted')
      return 'bg-status-verified/15 text-status-verified border-status-verified/35';
    if (status === 'Declined')
      return 'bg-status-declined/15 text-status-declined border-status-declined/35';
    if (status === 'Reschedule Requested')
      return 'bg-status-pending/15 text-status-pending border-status-pending/35';
    return 'bg-accent/15 text-accent border-accent/35';
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-accent">
            Tryout &amp; Scrim Scheduler
          </p>
          <h1 className="text-2xl font-semibold text-text-primary mt-1">
            Tryout Calendar
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Automatically synced with in-app chat invites. Click any event to inspect comms or
            update status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Toggle */}
          <div className="inline-flex rounded-md bg-surface border border-border p-0.5">
            <button
              type="button"
              onClick={() => setView('month')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                view === 'month'
                  ? 'bg-elevated text-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Month View
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                view === 'list'
                  ? 'bg-elevated text-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Upcoming List
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            New Tryout / Scrim
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-verified" />
          Accepted ({state.tryouts.filter((t) => t.status === 'Accepted').length})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" />
          Pending ({state.tryouts.filter((t) => t.status === 'Pending').length})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-pending" />
          Reschedule ({state.tryouts.filter((t) => t.status === 'Reschedule Requested').length})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-declined" />
          Declined ({state.tryouts.filter((t) => t.status === 'Declined').length})
        </span>
      </div>

      {view === 'month' ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {/* Month Navigation */}
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCursorDate(new Date(now.getFullYear(), now.getMonth(), 1));
                }}
                className="px-2.5 py-1 rounded border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCursorDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded border border-border hover:border-border-hover text-text-secondary hover:text-text-primary"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCursorDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded border border-border hover:border-border-hover text-text-secondary hover:text-text-primary"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-border bg-bg/60">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 px-3 text-[11px] font-mono-num uppercase tracking-wider text-text-muted text-center sm:text-left"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-border">
            {calendarDays.map((cell) => {
              const dayEvents = eventsByDate[cell.dateStr] || [];
              const isToday = cell.dateStr === todayStr;
              return (
                <div
                  key={cell.dateStr}
                  onClick={() => {
                    if (dayEvents.length === 1) {
                      setSelectedEventId(dayEvents[0].id);
                      setSelectedDayStr(null);
                    } else if (dayEvents.length > 1) {
                      setSelectedDayStr(cell.dateStr);
                      setSelectedEventId(dayEvents[0].id);
                    }
                  }}
                  className={`min-h-[92px] sm:min-h-[112px] p-2 transition-colors ${
                    cell.inMonth ? 'bg-surface' : 'bg-bg/50 opacity-50'
                  } ${dayEvents.length > 0 ? 'cursor-pointer hover:bg-elevated/60' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs font-mono-num inline-flex items-center justify-center w-6 h-6 rounded-full ${
                        isToday
                          ? 'bg-accent text-bg font-bold'
                          : 'text-text-secondary'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-mono-num text-text-muted">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEventId(ev.id);
                          setSelectedDayStr(null);
                        }}
                        className={`w-full text-left px-1.5 py-1 rounded border text-[10px] leading-tight truncate transition-opacity hover:opacity-90 ${statusColor(
                          ev.status
                        )}`}
                      >
                        <span className="font-mono-num font-semibold">{ev.time}</span>{' '}
                        <span className="hidden sm:inline">
                          · {ev.teamName.split(' ')[0]} / @{ev.playerHandle}
                        </span>
                      </button>
                    ))}
                    {dayEvents.length > 2 && (
                      <p className="text-[10px] text-text-muted pl-1">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Upcoming List View */
        <div className="space-y-3">
          {sortedEvents.length === 0 ? (
            <div className="py-16 text-center bg-surface border border-border rounded-xl">
              <p className="text-sm text-text-secondary">No tryouts or scrims scheduled yet.</p>
            </div>
          ) : (
            sortedEvents.map((ev) => {
              const player = state.players.find((p) => p.id === ev.playerId);
              const game = GAME_MAP[ev.gameId];
              return (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEventId(ev.id)}
                  className="cursor-pointer bg-surface border border-border hover:border-border-hover rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="px-3 py-2 rounded-lg bg-bg border border-border text-center shrink-0 min-w-[78px]">
                      <p className="text-[10px] font-mono-num uppercase text-text-muted">
                        {ev.date.slice(5)}
                      </p>
                      <p className="text-sm font-mono-num font-bold text-accent mt-0.5">
                        {ev.time}
                      </p>
                      <p className="text-[10px] font-mono-num text-text-muted">{ev.timezone}</p>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono-num text-[10px] font-semibold">
                          {game?.abbr ?? ev.gameId}
                        </span>
                        <h3 className="text-sm font-semibold text-text-primary">{ev.format}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusColor(
                            ev.status
                          )}`}
                        >
                          {ev.status}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary mt-1">
                        {ev.teamName} with{' '}
                        <span className="text-text-primary font-medium">
                          {player?.displayName ?? ev.playerName} (@{ev.playerHandle})
                        </span>{' '}
                        · {ev.serverRegion}
                      </p>
                      <p className="text-xs text-text-muted mt-1 line-clamp-1">{ev.notes}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/messages?thread=${ev.threadId}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border hover:border-border-hover text-xs text-text-secondary hover:text-text-primary"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Open Chat
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Event Detail Drawer */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tryout event details"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedEventId(null);
              setSelectedDayStr(null);
            }
          }}
        >
          <div className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono-num uppercase text-accent">
                  {GAME_MAP[selectedEvent.gameId]?.name}
                </p>
                <h2 className="text-sm font-semibold text-text-primary mt-0.5">
                  {selectedEvent.format}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedEventId(null);
                  setSelectedDayStr(null);
                }}
                aria-label="Close detail drawer"
                className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-elevated"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {selectedDayStr && (eventsByDate[selectedDayStr]?.length ?? 0) > 1 && (
                <div className="flex flex-wrap gap-1.5 pb-3 border-b border-border">
                  {eventsByDate[selectedDayStr].map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      className={`px-2.5 py-1 rounded text-xs font-mono-num border ${
                        ev.id === selectedEvent.id
                          ? 'bg-accent/15 border-accent/40 text-accent'
                          : 'bg-bg border-border text-text-secondary'
                      }`}
                    >
                      {ev.time} · @{ev.playerHandle}
                    </button>
                  ))}
                </div>
              )}

              {/* Status pill */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor(
                    selectedEvent.status
                  )}`}
                >
                  {selectedEvent.status}
                </span>
              </div>

              {/* Participant card */}
              {(() => {
                const participant = state.players.find((p) => p.id === selectedEvent.playerId);
                return (
                  <div className="p-3.5 rounded-lg bg-bg border border-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        name={selectedEvent.playerName}
                        handle={selectedEvent.playerHandle}
                        color={participant?.avatarColor ?? '#B794F6'}
                        imageUrl={participant?.customAvatarUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/players/${selectedEvent.playerHandle}`}
                          className="text-xs font-semibold text-text-primary hover:text-accent block truncate"
                        >
                          {selectedEvent.playerName} (@{selectedEvent.playerHandle})
                        </Link>
                        <p className="text-[11px] text-text-secondary truncate">
                          {selectedEvent.teamName} · {participant?.primaryRole ?? 'Competitor'}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/cv/${selectedEvent.playerHandle}`}
                      className="text-[11px] text-accent hover:text-accent-hover shrink-0"
                    >
                      CV →
                    </Link>
                  </div>
                );
              })()}

              {/* Schedule Info */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-bg border border-border">
                  <Clock className="w-4 h-4 text-accent shrink-0" />
                  <span className="font-mono-num text-text-primary">
                    {selectedEvent.date} · {selectedEvent.time} {selectedEvent.timezone}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-bg border border-border">
                  <MapPin className="w-4 h-4 text-text-muted shrink-0" />
                  <span className="text-text-secondary">{selectedEvent.serverRegion}</span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-bg border border-border">
                  <Headphones className="w-4 h-4 text-text-muted shrink-0" />
                  <span className="font-mono-num text-text-secondary">
                    {selectedEvent.discordComms}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-text-muted font-semibold mb-1.5">
                  Session Notes
                </p>
                <p className="text-xs text-text-secondary leading-relaxed p-3 rounded-lg bg-bg border border-border">
                  {selectedEvent.notes}
                </p>
              </div>

              {/* Status Controls */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-text-muted font-semibold mb-2">
                  Update Status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateTryoutStatus(selectedEvent.id, 'Accepted')}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-status-verified/15 hover:bg-status-verified/25 border border-status-verified/35 text-status-verified text-xs font-semibold transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTryoutStatus(selectedEvent.id, 'Declined')}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-status-declined/10 hover:bg-status-declined/20 border border-status-declined/35 text-status-declined text-xs font-medium transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Decline
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border">
              <button
                type="button"
                onClick={() => navigate(`/messages?thread=${selectedEvent.threadId}`)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Open Chat Thread
              </button>
            </div>
          </div>
        </div>
      )}

      <TryoutInviteModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
};

function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}
