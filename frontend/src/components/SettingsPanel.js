import React from 'react';
import { Type, Contrast, Eye, Check, Mic, Gauge } from 'lucide-react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { toast } from 'sonner';

const SettingsPanel = () => {
  const {
    fontSize,
    highContrast,
    colorBlindMode,
    ttsVoice,
    ttsSpeed,
    updateFontSize,
    toggleHighContrast,
    updateColorBlindMode,
    updateTtsVoice,
    updateTtsSpeed,
  } = useAccessibility();

  const fontSizes = [
    { value: 'base', label: 'Normal', size: '16px' },
    { value: 'lg', label: 'Large', size: '20px' },
    { value: 'xl', label: 'Extra Large', size: '24px' },
    { value: '2xl', label: 'XXL', size: '30px' },
  ];

  const colorBlindModes = [
    { value: null, label: 'None', description: 'Normal vision' },
    { value: 'protanopia', label: 'Protanopia', description: 'Red-blind' },
    { value: 'deuteranopia', label: 'Deuteranopia', description: 'Green-blind' },
    { value: 'tritanopia', label: 'Tritanopia', description: 'Blue-blind' },
    { value: 'achromatopsia', label: 'Achromatopsia', description: 'Total color blind' },
  ];

  const ttsVoices = [
    { value: 'alloy', label: 'Alloy', description: 'Balanced, neutral' },
    { value: 'echo', label: 'Echo', description: 'Warm, conversational' },
    { value: 'fable', label: 'Fable', description: 'Expressive, storyteller' },
    { value: 'onyx', label: 'Onyx', description: 'Deep, authoritative' },
    { value: 'nova', label: 'Nova', description: 'Bright, friendly' },
    { value: 'shimmer', label: 'Shimmer', description: 'Soft, soothing' },
  ];

  const handleFontSizeChange = async (size) => {
    await updateFontSize(size);
    toast.success(`Font size changed to ${fontSizes.find(f => f.value === size)?.label}`);
  };

  const handleHighContrastToggle = async () => {
    await toggleHighContrast();
    toast.success(`High contrast ${!highContrast ? 'enabled' : 'disabled'}`);
  };

  const handleColorBlindModeChange = async (mode) => {
    await updateColorBlindMode(mode);
    toast.success(`Color blind mode: ${colorBlindModes.find(m => m.value === mode)?.label}`);
  };

  const handleVoiceChange = async (voice) => {
    await updateTtsVoice(voice);
    toast.success(`Voice changed to ${ttsVoices.find(v => v.value === voice)?.label}`);
  };

  const handleSpeedChange = async (speed) => {
    await updateTtsSpeed(speed);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6" data-testid="settings-panel">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-heading font-extrabold tracking-tight">Settings</h1>
        <p className="text-lg text-zinc-700">Customize your accessibility preferences</p>
      </div>

      {/* Font Size Settings */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="font-size-settings">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
            <Type className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold">Font Size</h2>
            <p className="text-base text-zinc-600">Adjust text size for better readability</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {fontSizes.map((size) => (
            <button
              key={size.value}
              onClick={() => handleFontSizeChange(size.value)}
              className={`h-20 px-4 rounded-xl text-base font-bold border-2 border-black shadow-brutal active:translate-y-1 active:shadow-brutal-sm ${
                fontSize === size.value
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-zinc-100'
              }`}
              data-testid={`font-size-${size.value}`}
            >
              <div className="flex flex-col items-center gap-1">
                <span>{size.label}</span>
                <span className="text-xs opacity-70">{size.size}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* High Contrast Settings */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="contrast-settings">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
              <Contrast className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-heading font-bold">High Contrast Mode</h2>
              <p className="text-base text-zinc-600">Increase contrast for better visibility</p>
            </div>
          </div>

          <button
            onClick={handleHighContrastToggle}
            className={`w-16 h-16 rounded-xl border-2 border-black shadow-brutal active:translate-y-1 active:shadow-brutal-sm ${
              highContrast
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-zinc-100'
            }`}
            data-testid="high-contrast-toggle"
          >
            {highContrast && <Check className="w-8 h-8 mx-auto" strokeWidth={3} />}
          </button>
        </div>
      </div>

      {/* Color Blind Mode Settings */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="colorblind-settings">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
            <Eye className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold">Color Blind Mode</h2>
            <p className="text-base text-zinc-600">Adjust colors for different types of color blindness</p>
          </div>
        </div>

        <div className="space-y-3">
          {colorBlindModes.map((mode) => (
            <button
              key={mode.value || 'none'}
              onClick={() => handleColorBlindModeChange(mode.value)}
              className={`w-full p-4 rounded-xl text-left border-2 border-black shadow-brutal-sm active:translate-y-1 active:shadow-none ${
                colorBlindMode === mode.value
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-zinc-100'
              }`}
              data-testid={`colorblind-mode-${mode.value || 'none'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold">{mode.label}</div>
                  <div className={`text-sm ${
                    colorBlindMode === mode.value ? 'text-zinc-300' : 'text-zinc-600'
                  }`}>
                    {mode.description}
                  </div>
                </div>
                {colorBlindMode === mode.value && (
                  <Check className="w-6 h-6" strokeWidth={3} />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* TTS Voice Settings */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="tts-voice-settings">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
            <Mic className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold">Reading Voice</h2>
            <p className="text-base text-zinc-600">Pick a voice for spoken text</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ttsVoices.map((voice) => (
            <button
              key={voice.value}
              onClick={() => handleVoiceChange(voice.value)}
              className={`p-4 rounded-xl text-left border-2 border-black shadow-brutal-sm active:translate-y-1 active:shadow-none ${
                ttsVoice === voice.value
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-zinc-100'
              }`}
              data-testid={`tts-voice-${voice.value}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-lg font-bold">{voice.label}</div>
                  <div className={`text-xs ${
                    ttsVoice === voice.value ? 'text-zinc-300' : 'text-zinc-600'
                  }`}>
                    {voice.description}
                  </div>
                </div>
                {ttsVoice === voice.value && (
                  <Check className="w-5 h-5 flex-shrink-0" strokeWidth={3} />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* TTS Speed Settings */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="tts-speed-settings">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
            <Gauge className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold">Reading Speed</h2>
            <p className="text-base text-zinc-600">Adjust how fast text is spoken</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold">Slow</span>
            <span
              className="px-4 py-2 bg-black text-white rounded-lg border-2 border-black font-bold text-lg"
              data-testid="tts-speed-value"
            >
              {ttsSpeed.toFixed(2)}x
            </span>
            <span className="text-base font-bold">Fast</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.05"
            value={ttsSpeed}
            onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer bg-zinc-200 accent-black border-2 border-black"
            data-testid="tts-speed-slider"
            aria-label="Reading speed"
          />
          <div className="grid grid-cols-5 gap-2">
            {[0.75, 1.0, 1.25, 1.5, 2.0].map((preset) => (
              <button
                key={preset}
                onClick={() => handleSpeedChange(preset)}
                className={`h-12 rounded-lg font-bold border-2 border-black text-sm ${
                  Math.abs(ttsSpeed - preset) < 0.01
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-zinc-100'
                }`}
                data-testid={`tts-speed-preset-${preset}`}
              >
                {preset}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;