import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AccessibilityContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PROFILES = {
  blind: {
    fontSize: 'xl',
    highContrast: false,
    colorBlindMode: null,
    ttsVoice: 'onyx',
    ttsSpeed: 1.25,
    dyslexiaMode: false,
  },
  lowvision: {
    fontSize: '2xl',
    highContrast: true,
    colorBlindMode: null,
    ttsVoice: 'alloy',
    ttsSpeed: 1.0,
    dyslexiaMode: false,
  },
  dyslexia: {
    fontSize: 'lg',
    highContrast: false,
    colorBlindMode: null,
    ttsVoice: 'fable',
    ttsSpeed: 0.9,
    dyslexiaMode: true,
  },
  colorblind: {
    fontSize: 'base',
    highContrast: false,
    colorBlindMode: 'deuteranopia',
    ttsVoice: 'alloy',
    ttsSpeed: 1.0,
    dyslexiaMode: false,
  },
};

export const AccessibilityProvider = ({ children }) => {
  const [fontSize, setFontSize] = useState('base');
  const [highContrast, setHighContrast] = useState(false);
  const [colorBlindMode, setColorBlindMode] = useState(null);
  const [ttsVoice, setTtsVoice] = useState('alloy');
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [dyslexiaMode, setDyslexiaMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    applySettings();
  }, [fontSize, highContrast, colorBlindMode, dyslexiaMode]);

  const loadSettings = async () => {
    try {
      const { data: s } = await axios.get(`${API}/settings`);
      setFontSize(s.font_size || 'base');
      setHighContrast(!!s.high_contrast);
      setColorBlindMode(s.color_blind_mode || null);
      setTtsVoice(s.tts_voice || 'alloy');
      setTtsSpeed(typeof s.tts_speed === 'number' ? s.tts_speed : 1.0);
      setDyslexiaMode(!!s.dyslexia_mode);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const persist = async (partial) => {
    try {
      await axios.post(`${API}/settings`, {
        font_size: partial.fontSize ?? fontSize,
        high_contrast: partial.highContrast ?? highContrast,
        color_blind_mode: partial.colorBlindMode !== undefined ? partial.colorBlindMode : colorBlindMode,
        tts_voice: partial.ttsVoice ?? ttsVoice,
        tts_speed: partial.ttsSpeed ?? ttsSpeed,
        dyslexia_mode: partial.dyslexiaMode ?? dyslexiaMode,
      });
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  };

  const applySettings = () => {
    const root = document.documentElement;
    root.classList.remove('text-size-base', 'text-size-lg', 'text-size-xl', 'text-size-2xl');
    root.classList.add(`text-size-${fontSize}`);

    root.classList.toggle('high-contrast', highContrast);
    root.classList.toggle('font-dyslexia', dyslexiaMode);

    root.classList.remove('filter-protanopia', 'filter-deuteranopia', 'filter-tritanopia', 'filter-achromatopsia');
    if (colorBlindMode) root.classList.add(`filter-${colorBlindMode}`);
  };

  const updateFontSize = async (size) => {
    setFontSize(size);
    await persist({ fontSize: size });
  };

  const toggleHighContrast = async () => {
    const next = !highContrast;
    setHighContrast(next);
    await persist({ highContrast: next });
  };

  const updateColorBlindMode = async (mode) => {
    setColorBlindMode(mode);
    await persist({ colorBlindMode: mode });
  };

  const updateTtsVoice = async (voice) => {
    setTtsVoice(voice);
    await persist({ ttsVoice: voice });
  };

  const updateTtsSpeed = async (speed) => {
    const clamped = Math.min(4.0, Math.max(0.25, Number(speed) || 1.0));
    setTtsSpeed(clamped);
    await persist({ ttsSpeed: clamped });
  };

  const toggleDyslexiaMode = async () => {
    const next = !dyslexiaMode;
    setDyslexiaMode(next);
    await persist({ dyslexiaMode: next });
  };

  const applyProfile = async (name) => {
    const preset = PROFILES[name];
    if (!preset) return;
    setFontSize(preset.fontSize);
    setHighContrast(preset.highContrast);
    setColorBlindMode(preset.colorBlindMode);
    setTtsVoice(preset.ttsVoice);
    setTtsSpeed(preset.ttsSpeed);
    setDyslexiaMode(preset.dyslexiaMode);
    await persist(preset);
  };

  // Detect which profile (if any) matches the current state
  const matchesProfile = (name) => {
    const p = PROFILES[name];
    if (!p) return false;
    return (
      p.fontSize === fontSize &&
      p.highContrast === highContrast &&
      p.colorBlindMode === colorBlindMode &&
      p.ttsVoice === ttsVoice &&
      Math.abs(p.ttsSpeed - ttsSpeed) < 0.01 &&
      p.dyslexiaMode === dyslexiaMode
    );
  };

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        highContrast,
        colorBlindMode,
        ttsVoice,
        ttsSpeed,
        dyslexiaMode,
        loading,
        updateFontSize,
        toggleHighContrast,
        updateColorBlindMode,
        updateTtsVoice,
        updateTtsSpeed,
        toggleDyslexiaMode,
        applyProfile,
        matchesProfile,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
};
