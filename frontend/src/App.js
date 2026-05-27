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
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border"
      data-testid="bottom-navigation"
    >
      <div className="max-w-2xl mx-auto px-4">
        <div className="grid grid-cols-3 gap-1 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`group h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors duration-150 ${
                  isActive
                    ? 'text-accent'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-xs font-medium">{item.label}</span>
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
      <div className="App min-h-screen bg-background text-foreground pb-24">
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
          {/* Header — minimal, no chunky borders */}
          <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="max-w-2xl mx-auto px-5 py-4 flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg bg-accent/15 text-accent flex items-center justify-center"
                aria-hidden="true"
              >
                <ScanLine className="w-5 h-5" strokeWidth={2.25} />
              </div>
              <h1 className="text-base font-bold tracking-tight">AccessLens</h1>
            </div>
          </header>

          <main className="max-w-2xl mx-auto px-5 py-8 fade-in">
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
              background: 'hsl(240 4% 10%)',
              color: 'hsl(0 0% 98%)',
              border: '1px solid hsl(240 4% 18%)',
              borderRadius: '12px',
              fontWeight: '500',
            },
          }}
        />
      </div>
    </AccessibilityProvider>
  );
}

export default App;
