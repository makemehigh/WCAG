import React from 'react';
import { Headphones, Eye, BookOpen, Palette, Check } from 'lucide-react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { toast } from 'sonner';

const PROFILES = [
  { id: 'blind',      label: 'Blind',       desc: 'Audio first',        icon: Headphones },
  { id: 'lowvision',  label: 'Low vision',  desc: 'High contrast, XL',  icon: Eye },
  { id: 'dyslexia',   label: 'Dyslexia',    desc: 'Lexend, spacing',    icon: BookOpen },
  { id: 'colorblind', label: 'Colorblind',  desc: 'Adjusted visuals',   icon: Palette },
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
    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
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
    toast.success(`${label} profile applied`);
  };

  return (
    <div className="space-y-8" data-testid="settings-panel">
      {/* Title */}
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Accessibility</h2>
        <p className="text-base text-muted-foreground">Tune the app to your needs.</p>
      </div>

      {/* Profiles — one-tap presets */}
      <Section title="Quick profiles" testId="profile-section">
        <div className="grid grid-cols-2 gap-2.5">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const active = matchesProfile(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleProfile(p.id)}
                className={`group text-left rounded-xl p-4 border transition-colors duration-150 ${
                  active
                    ? 'bg-accent/15 border-accent text-foreground'
                    : 'bg-card border-border hover:bg-popover'
                }`}
                data-testid={`profile-${p.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    active ? 'bg-accent text-accent-foreground' : 'bg-popover text-foreground'
                  }`}>
                    <Icon className="w-4 h-4" strokeWidth={2.25} />
                  </div>
                  {active && <Check className="w-4 h-4 text-accent" strokeWidth={3} />}
                </div>
                <p className="mt-3 text-sm font-semibold">{p.label}</p>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Text size */}
      <Section title="Text size" testId="font-size-settings">
        <div className="grid grid-cols-4 gap-2">
          {FONT_SIZES.map((s) => {
            const active = fontSize === s.value;
            return (
              <button
                key={s.value}
                onClick={() => updateFontSize(s.value)}
                className={`h-12 rounded-lg text-sm font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-card border border-border text-foreground hover:bg-popover'
                }`}
                data-testid={`font-size-${s.value}`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Toggles row */}
      <Section title="Display" testId="display-settings">
        <div className="space-y-2">
          <ToggleRow
            label="High contrast"
            description="Pure black background, white text"
            value={highContrast}
            onChange={toggleHighContrast}
            testId="high-contrast-toggle"
          />
          <ToggleRow
            label="Dyslexia-friendly font"
            description="Lexend with extra letter spacing"
            value={dyslexiaMode}
            onChange={toggleDyslexiaMode}
            testId="dyslexia-toggle"
          />
        </div>
      </Section>

      {/* Color blind mode */}
      <Section title="Color blindness" testId="colorblind-settings">
        <div className="flex flex-wrap gap-2">
          {COLORBLIND_MODES.map((m) => {
            const active = colorBlindMode === m.value;
            return (
              <button
                key={m.value || 'none'}
                onClick={() => updateColorBlindMode(m.value)}
                className={`h-9 px-3.5 rounded-full text-sm font-medium transition-colors duration-150 ${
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
        <div className="grid grid-cols-3 gap-2">
          {VOICES.map((v) => {
            const active = ttsVoice === v.value;
            return (
              <button
                key={v.value}
                onClick={() => updateTtsVoice(v.value)}
                className={`h-11 rounded-lg text-sm font-semibold transition-colors duration-150 ${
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
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Slow</span>
            <span
              className="px-2.5 py-1 rounded-md bg-accent/15 text-accent font-semibold"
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
          <div className="grid grid-cols-5 gap-1.5">
            {[0.75, 1.0, 1.25, 1.5, 2.0].map((preset) => {
              const active = Math.abs(ttsSpeed - preset) < 0.01;
              return (
                <button
                  key={preset}
                  onClick={() => updateTtsSpeed(preset)}
                  className={`h-9 rounded-md text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-card border border-border text-foreground hover:bg-popover'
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
    className="w-full flex items-center justify-between gap-4 rounded-xl bg-card border border-border p-4 hover:bg-popover transition-colors duration-150 text-left"
    data-testid={testId}
    role="switch"
    aria-checked={value}
  >
    <div className="min-w-0">
      <p className="text-base font-semibold text-foreground">{label}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    <span
      className={`relative inline-flex h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-150 ${
        value ? 'bg-accent' : 'bg-popover'
      }`}
      aria-hidden="true"
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-background transition-transform duration-150 ${
          value ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

export default SettingsPanel;
