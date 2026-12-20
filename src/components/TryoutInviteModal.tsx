import React, { useState, useEffect } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';
import { GAMES } from '../data/games';

interface TryoutInviteModalProps {
  open: boolean;
  onClose: () => void;
  defaultPlayerId?: string;
  onCreated?: (threadId: string) => void;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export const TryoutInviteModal: React.FC<TryoutInviteModalProps> = ({
  open,
  onClose,
  defaultPlayerId,
  onCreated,
}) => {
  const { state, currentTeam, sendTryoutInvite } = useApp();
  const [playerId, setPlayerId] = useState(defaultPlayerId || state.players[0]?.id || '');
  const selectedPlayer = state.players.find((p) => p.id === playerId);

  const [gameId, setGameId] = useState(selectedPlayer?.primaryGameId || 'cs2');
  const [date, setDate] = useState(getDefaultDate());
  const [time, setTime] = useState('19:00');
  const [timezone, setTimezone] = useState('CET');
  const [serverRegion, setServerRegion] = useState('EU Central (Frankfurt)');
  const [format, setFormat] = useState('2-hour Tryout Block');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (defaultPlayerId) {
      setPlayerId(defaultPlayerId);
      const found = state.players.find((p) => p.id === defaultPlayerId);
      if (found) setGameId(found.primaryGameId);
    }
  }, [defaultPlayerId, state.players, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerId) return;
    const invite = sendTryoutInvite({
      playerId,
      teamId: currentTeam.id,
      gameId,
      date,
      time,
      timezone,
      serverRegion,
      format,
      notes: notes.trim() || 'Structured scrim block with main core + brief comms debrief.',
    });
    setNotes('');
    onClose();
    onCreated?.(invite.threadId);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send Tryout / Scrim Invite"
      subtitle={`Sending as ${currentTeam.name} · Syncs to Messages & Calendar`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Player *
            </label>
            <select
              value={playerId}
              onChange={(e) => {
                setPlayerId(e.target.value);
                const found = state.players.find((p) => p.id === e.target.value);
                if (found) setGameId(found.primaryGameId);
              }}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              {state.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.handle} — {p.displayName} ({p.primaryRole})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Game</label>
            <select
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              {GAMES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Time *</label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              {['CET', 'GMT', 'EET', 'EST', 'PST', 'KST', 'JST', 'BRT'].map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              <option value="2-hour Tryout Block">2-hour Tryout Block</option>
              <option value="BO3 Scrim">BO3 Scrim</option>
              <option value="BO3 Scrim + VOD Review">BO3 Scrim + VOD Review</option>
              <option value="1-hour Role Evaluation">1-hour Role Evaluation</option>
              <option value="Comms & Dry-Run Session">Comms &amp; Dry-Run Session</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Server / Region
            </label>
            <input
              type="text"
              value={serverRegion}
              onChange={(e) => setServerRegion(e.target.value)}
              placeholder="e.g., EU Central (Frankfurt)"
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">
            Tryout Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Maps, expected role, warmup expectations, or Discord lobby details..."
            className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary placeholder:text-text-muted resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-md border border-border hover:border-border-hover text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-bg text-xs font-semibold transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Send Tryout Invite
          </button>
        </div>
      </form>
    </Modal>
  );
};
