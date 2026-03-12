import React, { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Settings, History, ScanLine } from 'lucide-react';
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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black z-50" data-testid="bottom-navigation">
      <div className="max-w-2xl mx-auto px-4">
        <div className="grid grid-cols-3 gap-2 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`h-14 rounded-lg font-bold border-2 border-black flex flex-col items-center justify-center gap-1 ${
                  isActive
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-zinc-100'
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon className="w-5 h-5" strokeWidth={2.5} />
                <span className="text-xs">{item.label}</span>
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

  const handleScanComplete = (scan) => {
    setCurrentScan(scan);
  };

  const handleBack = () => {
    setCurrentScan(null);
  };

  return (
    <div>
      {currentScan ? (
        <ResultsDisplay scan={currentScan} onBack={handleBack} />
      ) : (
        <Scanner onScanComplete={handleScanComplete} />
      )}
    </div>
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
      <div className="App min-h-screen bg-background pb-24">
        {/* SVG Filters for Color Blindness */}
        <svg className="hidden">
          <defs>
            <filter id="protanopia-filter">
              <feColorMatrix type="matrix" values="0.567, 0.433, 0,     0, 0
                                                    0.558, 0.442, 0,     0, 0
                                                    0,     0.242, 0.758, 0, 0
                                                    0,     0,     0,     1, 0" />
            </filter>
            <filter id="deuteranopia-filter">
              <feColorMatrix type="matrix" values="0.625, 0.375, 0,   0, 0
                                                    0.7,   0.3,   0,   0, 0
                                                    0,     0.3,   0.7, 0, 0
                                                    0,     0,     0,   1, 0" />
            </filter>
            <filter id="tritanopia-filter">
              <feColorMatrix type="matrix" values="0.95, 0.05,  0,     0, 0
                                                    0,    0.433, 0.567, 0, 0
                                                    0,    0.475, 0.525, 0, 0
                                                    0,    0,     0,     1, 0" />
            </filter>
          </defs>
        </svg>

        <BrowserRouter>
          {/* Header */}
          <header className="bg-white border-b-2 border-black py-6 px-4 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 bg-accent rounded-lg border-2 border-black flex items-center justify-center">
                  <ScanLine className="w-7 h-7" strokeWidth={2.5} />
                </div>
                <h1 className="text-3xl font-heading font-extrabold tracking-tight">AccessLens</h1>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPanel />} />
            </Routes>
          </main>

          {/* Bottom Navigation */}
          <Navigation />
        </BrowserRouter>

        {/* Toast Notifications */}
        <Toaster 
          position="top-center" 
          toastOptions={{
            style: {
              background: 'white',
              color: 'black',
              border: '2px solid black',
              borderRadius: '1rem',
              boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)',
              fontWeight: '600',
            },
          }}
        />
      </div>
    </AccessibilityProvider>
  );
}

export default App;