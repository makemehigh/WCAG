import React from 'react';
import { Headphones, Eye, BookOpen, Palette, Check } from 'lucide-react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { toast } from 'sonner';

const PROFILES = [
  { id: 'blind',      label: 'Blind',       desc: 'Audio-first',         icon: Headphones },
  { id: 'lowvision',  label: 'Low vision',  desc: 'High contrast',       icon: Eye },
  { id: 'dyslexia',   label: 'Dyslexia',    desc: 'Easier to read',      icon: BookOpen },
  { id: 'colorblind', label: 'Colorblind',  desc: 'Adjusted visuals',    icon: Palette },
];

const FONT_SIZES = [
  { value: 'base', label: 'S' },
  { value: 'lg',   label: 'M' },
  { value: 'xl',   label: 'L' },
  { value: '2xl',  label: 'XL' },
];

const VOICES = [
  { value: 'alloy',   label: 'Alloy' },
  { value: 'echo',    label: 'Echo' },
  { value: 'fable',   label: 'Fable' },
  { value: 'onyx',    label: 'Onyx' },
  { value: 'nova',    label: 'Nova' },
  { value: 'shimmer', label: 'Shimmer' },
];

const COLORBLIND_MODES = [
  { value: null,           label: 'Off' },
  { value: 'protanopia',   label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia',   label: 'Tritanopia' },
  { value: 'achromatopsia',label: 'Achromatopsia' },
];

const Section = ({ title, children, testId }) => (
  <section className="space-y-3" data-testid={testId}>
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/80 px-1">
      {title}
    </h3>
    {children}
  </section>
);

const SettingsPanel = () => {
  const {
    fontSize, highContrast, colorBlindMode, ttsVoice, ttsSpeed, dyslexiaMode,
    updateFontSize, toggleHighContrast, updateColorBlindMode,
    updateTtsVoice, updateTtsSpeed, toggleDyslexiaMode,
    applyProfile, matchesProfile,
  } = useAccessibility();

  const handleProfile = async (id) => {
    await applyProfile(id);
    const label = PROFILES.find((p) => p.id === id)?.label;
    toast.success(`${label} preset applied`);
  };

  return (
    <div className="space-y-8" data-testid="settings-panel">
      {/* Title */}
      <div className="space-y-1.5 px-1">
        <h2 className="text-[26px] font-bold tracking-tight">Accessibility</h2>
        <p className="text-[14px] text-muted-foreground">Tune the app to your needs.</p>
      </div>

      {/* Profiles — one-tap presets */}
      <Section title="Quick presets" testId="profile-section">
        <div className="grid grid-cols-2 gap-2">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const active = matchesProfile(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleProfile(p.id)}
                aria-pressed={active}
                className={`text-left rounded-2xl p-4 border transition-all duration-150 active:scale-[0.98] ${
                  active
                    ? 'bg-accent/10 border-accent/40'
                    : 'bg-card border-border hover:bg-popover'
                }`}
                data-testid={`profile-${p.id}`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      active ? 'bg-accent text-accent-foreground' : 'bg-popover text-foreground/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2.25} />
                  </div>
                  {active && <Check className="w-4 h-4 text-accent mt-1" strokeWidth={3} />}
                </div>
                <p className="mt-3 text-[14px] font-semibold">{p.label}</p>
                <p className="text-[12px] text-muted-foreground">{p.desc}</p>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Display toggles */}
      <Section title="Display" testId="display-settings">
        <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
          <ToggleRow
            label="High contrast"
            description="Pure black and white"
            value={highContrast}
            onChange={toggleHighContrast}
            testId="high-contrast-toggle"
          />
          <ToggleRow
            label="Dyslexia-friendly font"
            description="Lexend with extra spacing"
            value={dyslexiaMode}
            onChange={toggleDyslexiaMode}
            testId="dyslexia-toggle"
          />
        </div>
      </Section>

      {/* Text size */}
      <Section title="Text size" testId="font-size-settings">
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-card rounded-2xl border border-border">
          {FONT_SIZES.map((s) => {
            const active = fontSize === s.value;
            return (
              <button
                key={s.value}
                onClick={() => updateFontSize(s.value)}
                aria-pressed={active}
                className={`h-10 rounded-xl text-sm font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`font-size-${s.value}`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Color blind mode */}
      <Section title="Color vision" testId="colorblind-settings">
        <div className="flex flex-wrap gap-1.5">
          {COLORBLIND_MODES.map((m) => {
            const active = colorBlindMode === m.value;
            return (
              <button
                key={m.value || 'none'}
                onClick={() => updateColorBlindMode(m.value)}
                aria-pressed={active}
                className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-card border border-border text-foreground hover:bg-popover'
                }`}
                data-testid={`colorblind-mode-${m.value || 'none'}`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Voice */}
      <Section title="Reading voice" testId="tts-voice-settings">
        <div className="grid grid-cols-3 gap-1.5">
          {VOICES.map((v) => {
            const active = ttsVoice === v.value;
            return (
              <button
                key={v.value}
                onClick={() => updateTtsVoice(v.value)}
                aria-pressed={active}
                className={`h-10 rounded-xl text-[13px] font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-card border border-border text-foreground hover:bg-popover'
                }`}
                data-testid={`tts-voice-${v.value}`}
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Speed */}
      <Section title="Reading speed" testId="tts-speed-settings">
        <div className="rounded-2xl bg-card border border-border p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Slow</span>
            <span
              className="px-2.5 py-0.5 rounded-md bg-accent/15 text-accent font-semibold text-[13px]"
              data-testid="tts-speed-value"
            >
              {ttsSpeed.toFixed(2)}x
            </span>
            <span className="text-muted-foreground">Fast</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.05"
            value={ttsSpeed}
            onChange={(e) => updateTtsSpeed(parseFloat(e.target.value))}
            className="w-full accent-accent"
            data-testid="tts-speed-slider"
            aria-label="Reading speed"
          />
          <div className="grid grid-cols-5 gap-1">
            {[0.75, 1.0, 1.25, 1.5, 2.0].map((preset) => {
              const active = Math.abs(ttsSpeed - preset) < 0.01;
              return (
                <button
                  key={preset}
                  onClick={() => updateTtsSpeed(preset)}
                  aria-pressed={active}
                  className={`h-8 rounded-md text-[11px] font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-popover'
                  }`}
                  data-testid={`tts-speed-preset-${preset}`}
                >
                  {preset}x
                </button>
              );
            })}
          </div>
        </div>
      </Section>
    </div>
  );
};

const ToggleRow = ({ label, description, value, onChange, testId }) => (
  <button
    onClick={onChange}
    className="w-full flex items-center justify-between gap-4 px-4 py-4 hover:bg-popover/60 transition-colors duration-150 text-left"
    data-testid={testId}
    role="switch"
    aria-checked={value}
  >
    <div className="min-w-0">
      <p className="text-[14px] font-semibold text-foreground">{label}</p>
      <p className="text-[12px] text-muted-foreground">{description}</p>
    </div>
    <span
      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-150 ${
        value ? 'bg-accent' : 'bg-popover'
      }`}
      aria-hidden="true"
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-background transition-transform duration-150 ${
          value ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

export default SettingsPanel;
