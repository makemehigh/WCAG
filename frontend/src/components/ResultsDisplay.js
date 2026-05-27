import React, { useState } from 'react';
import { Volume2, Copy, Check, ArrowLeft, Download, Pause, Headphones, BookOpen, Sparkles, Loader2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { useAccessibility } from '../contexts/AccessibilityContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MODES = [
  { id: 'listen', label: 'Listen', icon: Headphones },
  { id: 'read', label: 'Read', icon: BookOpen },
  { id: 'simplify', label: 'Simplify', icon: Sparkles },
];

const ResultsDisplay = ({ scan, onBack }) => {
  const [mode, setMode] = useState('read');
  const [playing, setPlaying] = useState(false);
  const [audioEl, setAudioEl] = useState(null);
  const [copied, setCopied] = useState(false);
  const [simplified, setSimplified] = useState(null);
  const [simplifying, setSimplifying] = useState(false);
  const { fontSize, ttsVoice, ttsSpeed } = useAccessibility();

  const stopAudio = () => {
    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
      try { URL.revokeObjectURL(audioEl.src); } catch (_) {}
    }
    setAudioEl(null);
    setPlaying(false);
  };

  const handlePlayPause = async () => {
    if (playing) { stopAudio(); return; }
    try {
      setPlaying(true);
      const response = await axios.post(
        `${API}/text-to-speech`,
        { text: scan.extracted_text, voice: ttsVoice, speed: ttsSpeed },
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(response.data);
      const audio = new Audio(url);
      setAudioEl(audio);
      audio.play();
      audio.onended = () => stopAudio();
    } catch (err) {
      console.error('TTS error:', err);
      toast.error("Couldn't play audio");
      setPlaying(false);
    }
  };

  const handleSimplify = async () => {
    if (simplified || simplifying) return;
    try {
      setSimplifying(true);
      const response = await axios.post(`${API}/simplify`, { text: scan.extracted_text });
      setSimplified(response.data.simplified_text);
    } catch (err) {
      console.error('Simplify error:', err);
      toast.error("Couldn't simplify text");
    } finally {
      setSimplifying(false);
    }
  };

  const handleCopy = () => {
    const text = mode === 'simplify' && simplified ? simplified : scan.extracted_text;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied');
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const text = mode === 'simplify' && simplified ? simplified : scan.extracted_text;
    const a = document.createElement('a');
    const blob = new Blob([text], { type: 'text/plain' });
    a.href = URL.createObjectURL(blob);
    a.download = `accesslens-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Saved');
  };

  const handleModeChange = (next) => {
    if (next === mode) return;
    if (mode === 'listen' && playing) stopAudio();
    setMode(next);
    if (next === 'simplify' && !simplified && !simplifying) handleSimplify();
  };

  const textSizeClass = {
    base: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
    '2xl': 'text-3xl',
  }[fontSize] || 'text-lg';

  return (
    <div className="space-y-5 fade-in" data-testid="results-display">
      {/* Top bar — minimal */}
      <div className="flex items-center justify-between -mx-2">
        <button
          onClick={onBack}
          className="h-9 px-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-card flex items-center gap-1.5"
          data-testid="back-btn"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.25} />
          Back
        </button>
        <p className="text-xs text-muted-foreground px-2" data-testid="scan-timestamp">
          {new Date(scan.timestamp).toLocaleString(undefined, {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
          })}
        </p>
      </div>

      {/* Mode switcher — pill style */}
      <div
        role="tablist"
        aria-label="Reading mode"
        className="grid grid-cols-3 gap-0.5 p-1 bg-card rounded-full border border-border"
        data-testid="mode-switcher"
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(m.id)}
              className={`h-10 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 ${
                active
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              data-testid={`mode-${m.id}`}
            >
              <Icon className="w-[15px] h-[15px]" strokeWidth={2.25} />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Mode content */}
      {mode === 'listen' && (
        <div
          className="rounded-2xl bg-card border border-border p-10 flex flex-col items-center text-center gap-6"
          data-testid="listen-panel"
        >
          <button
            onClick={handlePlayPause}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
              playing
                ? 'bg-accent/15 text-accent ring-2 ring-accent/40'
                : 'bg-accent text-accent-foreground hover:bg-accent/90'
            }`}
            aria-label={playing ? 'Stop' : 'Play audio'}
            data-testid="play-audio-btn"
          >
            {playing ? (
              <Pause className="w-9 h-9" strokeWidth={2.25} />
            ) : (
              <Volume2 className="w-9 h-9" strokeWidth={2.25} />
            )}
          </button>
          <div className="space-y-1">
            <p className="text-[15px] font-semibold text-foreground" data-testid="listen-status">
              {playing ? 'Reading aloud…' : 'Tap to listen'}
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="capitalize">{ttsVoice}</span> · {ttsSpeed.toFixed(2)}x
            </p>
          </div>
        </div>
      )}

      {mode === 'read' && (
        <article
          className="rounded-2xl bg-card border border-border px-6 py-7 sm:px-7 sm:py-8"
          data-testid="read-panel"
        >
          <p
            className={`whitespace-pre-wrap leading-[1.7] font-medium text-foreground ${textSizeClass}`}
            data-testid="extracted-text"
          >
            {scan.extracted_text}
          </p>
        </article>
      )}

      {mode === 'simplify' && (
        <article
          className="rounded-2xl bg-card border border-border px-6 py-7 sm:px-7 sm:py-8 font-dyslexia"
          data-testid="simplify-panel"
        >
          {simplifying ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-muted-foreground">
              <Loader2 className="w-6 h-6 text-accent animate-spin" />
              <p className="text-sm font-medium">Making this easier to read…</p>
            </div>
          ) : simplified ? (
            <p
              className={`whitespace-pre-wrap leading-[1.85] font-medium text-foreground ${textSizeClass}`}
              data-testid="simplified-text"
            >
              {simplified}
            </p>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10">
              <button
                onClick={handleSimplify}
                className="h-10 px-5 rounded-full bg-accent text-accent-foreground font-semibold text-sm flex items-center gap-1.5"
                data-testid="simplify-retry-btn"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2.25} />
                Simplify
              </button>
            </div>
          )}
        </article>
      )}

      {/* Secondary actions — quiet, right-aligned */}
      <div className="flex items-center gap-2 justify-end pt-1">
        <button
          onClick={handleCopy}
          className="h-9 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card flex items-center gap-1.5"
          aria-label="Copy text"
          data-testid="copy-text-btn"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-accent" strokeWidth={2.5} /> : <Copy className="w-3.5 h-3.5" strokeWidth={2} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          onClick={handleDownload}
          className="h-9 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card flex items-center gap-1.5"
          aria-label="Download text"
          data-testid="download-text-btn"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2} />
          Save
        </button>
      </div>
    </div>
  );
};

export default ResultsDisplay;
