import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AccessibilityContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AccessibilityProvider = ({ children }) => {
  const [fontSize, setFontSize] = useState('base');
  const [highContrast, setHighContrast] = useState(false);
  const [colorBlindMode, setColorBlindMode] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Apply settings to document
  useEffect(() => {
    applySettings();
  }, [fontSize, highContrast, colorBlindMode]);

  const loadSettings = async () => {
    try {
      const response = await axios.get(`${API}/settings`);
      const settings = response.data;
      setFontSize(settings.font_size || 'base');
      setHighContrast(settings.high_contrast || false);
      setColorBlindMode(settings.color_blind_mode || null);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await axios.post(`${API}/settings`, {
        font_size: newSettings.fontSize || fontSize,
        high_contrast: newSettings.highContrast !== undefined ? newSettings.highContrast : highContrast,
        color_blind_mode: newSettings.colorBlindMode !== undefined ? newSettings.colorBlindMode : colorBlindMode,
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const applySettings = () => {
    const root = document.documentElement;
    
    // Apply font size
    root.classList.remove('text-size-base', 'text-size-lg', 'text-size-xl', 'text-size-2xl');
    root.classList.add(`text-size-${fontSize}`);

    // Apply high contrast
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Apply color blind mode
    root.classList.remove('filter-protanopia', 'filter-deuteranopia', 'filter-tritanopia', 'filter-achromatopsia');
    if (colorBlindMode) {
      root.classList.add(`filter-${colorBlindMode}`);
    }
  };

  const updateFontSize = async (size) => {
    setFontSize(size);
    await saveSettings({ fontSize: size });
  };

  const toggleHighContrast = async () => {
    const newValue = !highContrast;
    setHighContrast(newValue);
    await saveSettings({ highContrast: newValue });
  };

  const updateColorBlindMode = async (mode) => {
    setColorBlindMode(mode);
    await saveSettings({ colorBlindMode: mode });
  };

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        highContrast,
        colorBlindMode,
        loading,
        updateFontSize,
        toggleHighContrast,
        updateColorBlindMode,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};