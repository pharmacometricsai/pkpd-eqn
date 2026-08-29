
import React, { useState } from 'react';
import type { Settings } from '../types';
import { GoogleGenAI } from '@google/genai';
import { Cog6ToothIcon, SunIcon, MoonIcon, SwatchIcon, ViewColumnsIcon, ListBulletIcon, SparklesIcon, EyeIcon, EyeSlashIcon } from '../components/Icons';

interface SettingsPageProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    apiKey: string;
    setApiKey: React.Dispatch<React.SetStateAction<string>>;
}

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; }> = ({ title, icon, children }) => (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
            {icon}
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h2>
        </header>
        <div className="p-4 space-y-4">{children}</div>
    </div>
);

const SettingItem: React.FC<{ label: string; description: string; children: React.ReactNode; }> = ({ label, description, children }) => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-2">
        <div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-200">{label}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">{description}</p>
        </div>
        <div className="mt-2 sm:mt-0 flex-shrink-0">{children}</div>
    </div>
);

const ToggleSwitch: React.FC<{ enabled: boolean; onChange: (enabled: boolean) => void }> = ({ enabled, onChange }) => (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${
        enabled ? 'bg-sky-600' : 'bg-slate-200 dark:bg-slate-600'
      }`}
    >
      <span className="sr-only">Use setting</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, setSettings, apiKey, setApiKey }) => {
    const [localApiKey, setLocalApiKey] = useState(apiKey);
    const [validationStatus, setValidationStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');
    const [showKey, setShowKey] = useState(false);

    const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };
    
    const handleVisibleTabChange = (tab: keyof Settings['visibleTabs'], value: boolean) => {
        setSettings(prev => ({
            ...prev,
            visibleTabs: {
                ...prev.visibleTabs,
                [tab]: value,
            }
        }))
    };

    const handleApiKeyValidation = async () => {
        setValidationStatus('validating');
        if (!localApiKey.trim()) {
            setApiKey('');
            setValidationStatus('idle');
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: localApiKey });
            await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: 'test' });
            
            setValidationStatus('valid');
            setApiKey(localApiKey);

            setTimeout(() => setValidationStatus('idle'), 3000);
        } catch (error) {
            console.error("API Key validation failed:", error);
            setValidationStatus('invalid');
            setTimeout(() => setValidationStatus('idle'), 5000);
        }
    };
    
    return (
    <div>
        <header className="mb-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="bg-slate-600 dark:bg-slate-700 p-2 rounded-lg">
                    <Cog6ToothIcon className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Settings</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
                Manage your application settings and preferences.
            </p>
        </header>
        <div className="space-y-8 max-w-4xl mx-auto">
            <SectionCard title="Appearance" icon={<SwatchIcon className="w-6 h-6 text-indigo-500" />}>
                <SettingItem label="Theme" description="Choose between light and dark mode.">
                    <div className="flex items-center gap-2 rounded-lg p-1 bg-slate-200 dark:bg-slate-700">
                       <button onClick={() => handleSettingChange('theme', 'light')} className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${settings.theme === 'light' ? 'bg-white shadow-sm text-sky-600' : 'text-slate-500 hover:text-slate-800'}`}>
                           <SunIcon className="w-5 h-5 inline-block mr-1" /> Light
                       </button>
                       <button onClick={() => handleSettingChange('theme', 'dark')} className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${settings.theme === 'dark' ? 'bg-slate-800 shadow-sm text-sky-400' : 'dark:text-slate-400 dark:hover:text-white'}`}>
                           <MoonIcon className="w-5 h-5 inline-block mr-1" /> Dark
                       </button>
                    </div>
                </SettingItem>
            </SectionCard>

            <SectionCard title="Glossary Display" icon={<ListBulletIcon className="w-6 h-6 text-emerald-500" />}>
                <SettingItem label="Sort Order" description="Set the default sort order for glossary terms.">
                    <select
                        value={settings.sortOrder}
                        onChange={(e) => handleSettingChange('sortOrder', e.target.value as Settings['sortOrder'])}
                        className="rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-slate-800 dark:text-slate-200 shadow-sm focus:border-sky-500 focus:ring-sky-500 sm:text-sm"
                    >
                        <option value="category">By Category, then A-Z</option>
                        <option value="asc">Alphabetical (A-Z)</option>
                        <option value="desc">Alphabetical (Z-A)</option>
                    </select>
                </SettingItem>
                <SettingItem label="Items Per Page" description="Choose how many items to show on each page.">
                    <select
                        value={settings.itemsPerPage}
                        onChange={(e) => handleSettingChange('itemsPerPage', Number(e.target.value) as Settings['itemsPerPage'])}
                        className="rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-slate-800 dark:text-slate-200 shadow-sm focus:border-sky-500 focus:ring-sky-500 sm:text-sm"
                    >
                        <option value={9}>9 Items</option>
                        <option value={12}>12 Items</option>
                        <option value={18}>18 Items</option>
                        <option value={999}>All Items</option>
                    </select>
                </SettingItem>
            </SectionCard>

            <SectionCard title="Right Panel Tabs" icon={<ViewColumnsIcon className="w-6 h-6 text-sky-500" />}>
                <SettingItem label="Show AI Assistant Tab" description="Display the Gemini-powered AI assistant.">
                    <ToggleSwitch enabled={settings.visibleTabs.assistant} onChange={(val) => handleVisibleTabChange('assistant', val)} />
                </SettingItem>
                 <SettingItem label="Show Details Tab" description="Display the main details and definitions.">
                    <ToggleSwitch enabled={settings.visibleTabs.details} onChange={(val) => handleVisibleTabChange('details', val)} />
                </SettingItem>
                 <SettingItem label="Show Calculator Tab" description="Display the interactive equation calculators.">
                    <ToggleSwitch enabled={settings.visibleTabs.calculator} onChange={(val) => handleVisibleTabChange('calculator', val)} />
                </SettingItem>
                 <SettingItem label="Show Knowledge Check Tab" description="Display the quiz for the selected term.">
                    <ToggleSwitch enabled={settings.visibleTabs.quiz} onChange={(val) => handleVisibleTabChange('quiz', val)} />
                </SettingItem>
            </SectionCard>

            <SectionCard title="AI Assistant" icon={<SparklesIcon className="w-6 h-6 text-sky-500" />}>
                <SettingItem label="Gemini API Key" description="Provide your own key. Leave empty to use the application's default key.">
                    <div className="flex flex-col items-end">
                        <div className="relative flex items-center">
                            <input
                                type={showKey ? "text" : "password"}
                                placeholder="Enter your API Key"
                                value={localApiKey}
                                onChange={(e) => {
                                    setLocalApiKey(e.target.value);
                                    setValidationStatus('idle');
                                }}
                                className="w-80 rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-slate-800 dark:text-slate-200 shadow-sm focus:border-sky-500 focus:ring-sky-500 sm:text-sm pr-10"
                            />
                            <button onClick={() => setShowKey(!showKey)} className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                {showKey ? <EyeSlashIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                            </button>
                        </div>
                        <button 
                            onClick={handleApiKeyValidation}
                            disabled={validationStatus === 'validating'}
                            className="mt-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 rounded-md hover:bg-sky-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 transition-colors"
                        >
                            {validationStatus === 'validating' ? 'Validating...' : 'Save & Validate'}
                        </button>
                        {validationStatus === 'valid' && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">API Key is valid and has been saved.</p>}
                        {validationStatus === 'invalid' && <p className="text-xs text-red-600 dark:text-red-400 mt-1">Invalid API Key. Please check and try again.</p>}
                    </div>
                </SettingItem>
            </SectionCard>
        </div>
  </div>
  )};
