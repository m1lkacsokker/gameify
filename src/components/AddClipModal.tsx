import React, { useState, useRef } from 'react';
import { Link2, Upload, Film, CheckCircle2, Info } from 'lucide-react';
import { Modal } from './Modal';
import { GAMES, CLIP_TAGS } from '../data/games';
import { ClipTag } from '../types';
import { parseEmbedUrl } from '../services/mockApi';
import { useApp } from '../context/AppContext';

interface AddClipModalProps {
  open: boolean;
  onClose: () => void;
  playerId: string;
  defaultGameId: string;
}

export const AddClipModal: React.FC<AddClipModalProps> = ({
  open,
  onClose,
  playerId,
  defaultGameId,
}) => {
  const { addHighlightClip } = useApp();
  const [tab, setTab] = useState<'embed' | 'upload'>('embed');
  const [title, setTitle] = useState('');
  const [gameId, setGameId] = useState(defaultGameId);
  const [tag, setTag] = useState<ClipTag>('1v4 Clutch');
  const [duration, setDuration] = useState('0:35');
  const [description, setDescription] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [localFileUrl, setLocalFileUrl] = useState<string>('');
  const [localFileName, setLocalFileName] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsed = parseEmbedUrl(embedUrl);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) return;
    const objectUrl = URL.createObjectURL(file);
    setLocalFileUrl(objectUrl);
    setLocalFileName(file.name);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setEmbedUrl('');
    setLocalFileUrl('');
    setLocalFileName('');
    setDuration('0:35');
    setTag('1v4 Clutch');
    setGameId(defaultGameId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (tab === 'embed' && !embedUrl.trim()) return;
    if (tab === 'upload' && !localFileUrl) return;

    addHighlightClip({
      playerId,
      title: title.trim(),
      gameId,
      tag,
      duration: duration.trim() || '0:30',
      description:
        description.trim() ||
        'Competitive match highlight uploaded for scout review.',
      sourceType: tab === 'upload' ? 'local' : 'embed',
      url: tab === 'upload' ? localFileUrl : embedUrl.trim(),
      platform: tab === 'upload' ? 'local' : parsed.platform,
    });
    resetForm();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Highlight Clip"
      subtitle="Embed from YouTube / Twitch / Medal.tv or preview a local video file."
      maxWidthClass="max-w-2xl"
    >
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-bg border border-border mb-5">
        <button
          type="button"
          onClick={() => setTab('embed')}
          className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
            tab === 'embed'
              ? 'bg-elevated text-text-primary border border-border-hover'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Link2 className="w-3.5 h-3.5 text-accent" />
          Embed Link (YouTube / Twitch / Medal)
        </button>
        <button
          type="button"
          onClick={() => setTab('upload')}
          className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
            tab === 'upload'
              ? 'bg-elevated text-text-primary border border-border-hover'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Upload className="w-3.5 h-3.5 text-accent" />
          Direct Video Upload (.mp4 / .webm)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === 'embed' ? (
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Clip URL *
            </label>
            <input
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=... or clips.twitch.tv/..."
              value={embedUrl}
              onChange={(e) => setEmbedUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:border-accent text-sm text-text-primary placeholder:text-text-muted"
            />
            {embedUrl.trim() && (
              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[11px] text-text-secondary mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-status-verified">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Detected: {parsed.label}
                  </span>
                  {parsed.embedUrl ? (
                    <span className="text-text-muted">Live iframe ready</span>
                  ) : (
                    <span className="text-text-muted">Fallback card preview</span>
                  )}
                </div>
                {parsed.embedUrl && (
                  <div className="aspect-video w-full rounded-lg overflow-hidden border border-border bg-bg">
                    <iframe
                      src={parsed.embedUrl}
                      title="Embed preview"
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-text-secondary">
                Select Local Video File *
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-accent">
                <Info className="w-3 h-3" />
                Local demo preview (no backend storage)
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-lg border border-dashed p-5 text-center transition-colors ${
                dragOver
                  ? 'border-accent bg-accent/10'
                  : 'border-border-hover hover:border-accent/60 bg-bg'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <Film className="w-6 h-6 text-accent mx-auto mb-2" />
              <p className="text-xs font-medium text-text-primary">
                {localFileName
                  ? `Selected: ${localFileName}`
                  : 'Drag & drop an .mp4 or .webm clip, or click to browse'}
              </p>
              <p className="text-[11px] text-text-muted mt-1">
                Generates an instant playable browser preview via URL.createObjectURL()
              </p>
            </div>

            {localFileUrl && (
              <div className="mt-3 rounded-lg overflow-hidden border border-border bg-black">
                <div className="px-3 py-1.5 bg-elevated border-b border-border flex items-center justify-between text-[11px]">
                  <span className="text-text-secondary truncate">{localFileName}</span>
                  <span className="text-accent font-mono-num shrink-0">LOCAL DEMO PREVIEW</span>
                </div>
                <video
                  src={localFileUrl}
                  controls
                  className="w-full max-h-56 object-contain bg-black"
                />
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">
            Clip Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g., 1v3 Inferno B-Site Post-Plant Clutch vs Nordic Mix"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:border-accent text-sm text-text-primary placeholder:text-text-muted"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Clip Tag
            </label>
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value as ClipTag)}
              className="w-full px-3 py-2 rounded-md bg-bg border border-border text-sm text-text-primary"
            >
              {CLIP_TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Duration
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="0:35"
              className="w-full px-3 py-2 rounded-md bg-bg border border-border font-mono-num text-sm text-text-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">
            Context / Tactical Note
          </label>
          <textarea
            rows={2}
            placeholder="Match stage, comms context, or role highlight..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
            disabled={
              !title.trim() ||
              (tab === 'embed' ? !embedUrl.trim() : !localFileUrl)
            }
            className="px-4 py-2 rounded-md bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-bg text-xs font-semibold transition-colors"
          >
            Publish Highlight
          </button>
        </div>
      </form>
    </Modal>
  );
};
