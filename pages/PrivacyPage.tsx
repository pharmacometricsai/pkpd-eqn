import React from 'react';
import { ShieldCheckIcon, KeyIcon, ChatBubbleLeftRightIcon, Cog6ToothIcon } from '../components/Icons';

const PrivacySection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; }> = ({ title, icon, children }) => (
    <section>
        <div className="flex items-center mb-3">
            {icon}
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 ml-3">{title}</h2>
        </div>
        <div className="text-slate-700 dark:text-slate-300 leading-relaxed space-y-3 pl-10">
            {children}
        </div>
    </section>
);


export const PrivacyPage: React.FC = () => (
    <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8">
            <header className="text-center mb-10">
                <ShieldCheckIcon className="w-16 h-16 mx-auto text-sky-500 mb-4" />
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Privacy Policy</h1>
                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    Your privacy is important to us. Here's how we handle your data.
                </p>
            </header>

            <div className="space-y-8">
                <PrivacySection
                    title="API Key"
                    icon={<KeyIcon className="w-7 h-7 text-amber-500" />}
                >
                    <p>
                        To use the AI Assistant feature, you can provide your own Google Gemini API key in the Settings page.
                    </p>
                    <p>
                        <strong>Storage:</strong> Your API key is stored exclusively in your browser's local storage. It is never transmitted to, or stored on, any server other than Google's for API validation.
                    </p>
                    <p>
                        <strong>Usage:</strong> The key is used by your browser to make direct calls to the Google Gemini API. If you do not provide a key, the application may use a built-in key for demonstration purposes, which is subject to usage limits.
                    </p>
                </PrivacySection>
                
                <PrivacySection
                    title="Chat History"
                    icon={<ChatBubbleLeftRightIcon className="w-7 h-7 text-emerald-500" />}
                >
                    <p>
                        Your conversations with the AI Assistant are private and ephemeral.
                    </p>
                    <p>
                        <strong>No Storage:</strong> We do not store, log, or monitor your chat history. Each conversation session is stateless and is lost once you select a new glossary term or refresh the page.
                    </p>
                </PrivacySection>

                <PrivacySection
                    title="Application Settings"
                    icon={<Cog6ToothIcon className="w-7 h-7 text-indigo-500" />}
                >
                    <p>
                       Your preferences for theme, sorting, and other display options are also saved in your browser's local storage to enhance your experience on return visits. This information is not tracked or analyzed.
                    </p>
                </PrivacySection>

                <section className="!mt-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    <p>This policy is subject to change. Last updated: July 2024.</p>
                </section>
            </div>
        </div>
    </div>
);
