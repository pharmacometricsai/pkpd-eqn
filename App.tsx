import React, { useState, useCallback, useRef, useEffect } from 'react';
import { glossaryData } from './data/glossaryData';
import type { GlossaryItem, Page, Settings } from './types';
import { RightPanel } from './components/RightPanel';
import { SideBar } from './components/SideBar';
import { GlossaryPage } from './pages/GlossaryPage';
import { SettingsPage } from './pages/SettingsPage';
import AboutPage from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';

const MOBILE_BREAKPOINT = 1024;
const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  sortOrder: 'category',
  itemsPerPage: 9,
  visibleTabs: {
    assistant: true,
    details: true,
    calculator: true,
    quiz: true,
  },
};

const App: React.FC = () => {
  const [isLgScreen, setIsLgScreen] = useState(window.innerWidth >= MOBILE_BREAKPOINT);
  const [currentPage, setCurrentPage] = useState<Page>('glossary');
  const [selectedItem, setSelectedItem] = useState<GlossaryItem | null>(glossaryData[0]);
  const [panelWidth, setPanelWidth] = useState(window.innerWidth * 0.35);
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem('gemini-user-api-key') || '';
  });
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const storedSettings = localStorage.getItem('pk-glossary-settings');
      if (storedSettings) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(storedSettings) };
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
    }
    return DEFAULT_SETTINGS;
  });

  const isResizingRef = useRef(false);
  
  const minPanelWidth = 320;
  const maxPanelWidth = window.innerWidth * 0.7;
  
  useEffect(() => {
    if (userApiKey) {
      localStorage.setItem('gemini-user-api-key', userApiKey);
    } else {
      localStorage.removeItem('gemini-user-api-key');
    }
  }, [userApiKey]);

  useEffect(() => {
    try {
      localStorage.setItem('pk-glossary-settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  }, [settings]);
  
  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    const handleResize = () => {
      setIsLgScreen(window.innerWidth >= MOBILE_BREAKPOINT);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePanelResize = useCallback((e: MouseEvent) => {
    if (!isResizingRef.current) return;
    let newWidth = window.innerWidth - e.clientX;
    
    if (newWidth < minPanelWidth) newWidth = minPanelWidth;
    if (newWidth > maxPanelWidth) newWidth = maxPanelWidth;
    
    setPanelWidth(newWidth);
  }, [minPanelWidth, maxPanelWidth]);

  const stopResizing = useCallback(() => {
    isResizingRef.current = false;
    window.removeEventListener('mousemove', handlePanelResize);
    window.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'auto';
    document.body.style.userSelect = 'auto';
  }, [handlePanelResize]);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    window.addEventListener('mousemove', handlePanelResize);
    window.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [handlePanelResize, stopResizing]);
  
  useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', handlePanelResize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [handlePanelResize, stopResizing]);

  const renderPage = () => {
    switch (currentPage) {
      case 'glossary':
        return (
            <GlossaryPage
                selectedItem={selectedItem}
                onSelectItem={setSelectedItem}
                settings={settings}
            />
        );
      case 'settings':
        return <SettingsPage 
                    settings={settings} 
                    setSettings={setSettings} 
                    apiKey={userApiKey}
                    setApiKey={setUserApiKey}
                />;
      case 'about':
        return <AboutPage />;
      case 'privacy':
        return <PrivacyPage />;
      default:
        return <GlossaryPage selectedItem={selectedItem} onSelectItem={setSelectedItem} settings={settings} />;
    }
  };

  if (isLgScreen) {
    return (
        <div className="flex h-screen font-sans bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <SideBar currentPage={currentPage} onNavigate={setCurrentPage} />
        
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
            {renderPage()}
        </main>
        
        {currentPage === 'glossary' && (
            <>
                <div 
                    className="w-1.5 h-full bg-slate-200 dark:bg-slate-700 hover:bg-sky-400 dark:hover:bg-sky-500 transition-colors cursor-col-resize flex-shrink-0 group flex items-center justify-center"
                    onMouseDown={startResizing}
                    aria-label="Resize panel"
                    role="separator"
                >
                <div className="w-px h-8 bg-slate-400 dark:bg-slate-500 group-hover:bg-sky-200 dark:group-hover:bg-sky-300 transition-colors" />
                </div>
                <aside 
                    className="bg-white dark:bg-slate-800 shadow-lg overflow-y-auto flex-shrink-0"
                    style={{ width: `${panelWidth}px` }}
                >
                    <RightPanel 
                        selectedItem={selectedItem}
                        glossaryData={glossaryData}
                        onSelectItem={setSelectedItem}
                        visibleTabs={settings.visibleTabs}
                        apiKey={userApiKey || (process.env.API_KEY as string)}
                    />
                </aside>
            </>
        )}
        </div>
    );
  }

  // Mobile/Tablet Layout
  return (
    <div className="flex h-screen font-sans bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <SideBar currentPage={currentPage} onNavigate={setCurrentPage} />
        <div className="flex-1 overflow-y-auto">
             {currentPage === 'glossary' && selectedItem ? (
                <RightPanel
                    selectedItem={selectedItem}
                    glossaryData={glossaryData}
                    onSelectItem={setSelectedItem}
                    visibleTabs={settings.visibleTabs}
                    apiKey={userApiKey || (process.env.API_KEY as string)}
                    onClose={() => setSelectedItem(null)}
                />
            ) : (
                <div className="p-4 sm:p-6 h-full">
                    {renderPage()}
                </div>
            )}
        </div>
    </div>
  );
};

export default App;