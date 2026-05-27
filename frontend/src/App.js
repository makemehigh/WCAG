import React, { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Settings, History, ScanLine } from 'lucide-react';
import { Toaster } from 'sonner';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import Scanner from './components/Scanner';
import ResultsDisplay from './components/ResultsDisplay';
import SettingsPanel from './components/SettingsPanel';
import HistoryList from './components/HistoryList';

const Navigation = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', label: 'Scan', icon: ScanLine },
    { path: '/history', label: 'History', icon: History },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-xl border-t border-border"
      data-testid="bottom-navigation"
    >
      <div className="max-w-md mx-auto px-6">
        <div className="flex items-center justify-between py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className="group relative flex flex-col items-center justify-center w-16 h-12 transition-colors duration-150"
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon
                  className={`w-[22px] h-[22px] transition-colors duration-150 ${
                    isActive ? 'text-accent' : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                  strokeWidth={isActive ? 2.25 : 1.85}
                />
                <span
                  className={`mt-1 w-1 h-1 rounded-full transition-opacity duration-150 ${
                    isActive ? 'bg-accent opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
                <span className="sr-only">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

const HomePage = () => {
  const [currentScan, setCurrentScan] = useState(null);

  return currentScan ? (
    <ResultsDisplay scan={currentScan} onBack={() => setCurrentScan(null)} />
  ) : (
    <Scanner onScanComplete={setCurrentScan} />
  );
};

const HistoryPage = () => {
  const [selectedScan, setSelectedScan] = useState(null);

  if (selectedScan) {
    return <ResultsDisplay scan={selectedScan} onBack={() => setSelectedScan(null)} />;
  }
  return <HistoryList onSelectScan={setSelectedScan} />;
};

function App() {
  return (
    <AccessibilityProvider>
      <div className="App min-h-screen bg-background text-foreground pb-28">
        {/* SVG Filters for Color Blindness */}
        <svg className="hidden" aria-hidden="true">
          <defs>
            <filter id="protanopia-filter">
              <feColorMatrix type="matrix" values="0.567 0.433 0 0 0
                                                    0.558 0.442 0 0 0
                                                    0     0.242 0.758 0 0
                                                    0     0     0 1 0" />
            </filter>
            <filter id="deuteranopia-filter">
              <feColorMatrix type="matrix" values="0.625 0.375 0 0 0
                                                    0.7   0.3   0 0 0
                                                    0     0.3   0.7 0 0
                                                    0     0     0 1 0" />
            </filter>
            <filter id="tritanopia-filter">
              <feColorMatrix type="matrix" values="0.95 0.05  0     0 0
                                                    0    0.433 0.567 0 0
                                                    0    0.475 0.525 0 0
                                                    0    0     0     1 0" />
            </filter>
          </defs>
        </svg>

        <BrowserRouter>
          {/* Minimal header */}
          <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
            <div className="max-w-md mx-auto px-6 h-14 flex items-center">
              <h1 className="text-[15px] font-bold tracking-tight">AccessLens</h1>
            </div>
          </header>

          <main className="max-w-md mx-auto px-6 pt-6 pb-10 fade-in">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPanel />} />
            </Routes>
          </main>

          <Navigation />
        </BrowserRouter>

        <Toaster
          position="top-center"
          theme="dark"
          toastOptions={{
            style: {
              background: 'hsl(240 4% 9%)',
              color: 'hsl(0 0% 98%)',
              border: '1px solid hsl(240 4% 16%)',
              borderRadius: '12px',
              fontWeight: '500',
              fontSize: '14px',
            },
          }}
        />
      </div>
    </AccessibilityProvider>
  );
}

export default App;
