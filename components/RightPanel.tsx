
import React, { useState, useEffect, useRef } from 'react';
import type { GlossaryItem, ChatMessage, Quiz, Settings, CodeSnippet } from '../types';
import { Category } from '../types';
import { BookOpenIcon, CalculatorIcon, SparklesIcon, ChevronDownIcon, PaperAirplaneIcon, PillIcon, QuizIcon, UsersIcon, LinkIcon, ChartBarIcon, DocumentArrowDownIcon, DocumentTextIcon, ArrowLongLeftIcon, CodeBracketIcon, ClipboardIcon, CheckIcon } from './Icons';
import { GoogleGenAI, Chat } from '@google/genai';
import { AUCCurve } from './visualizations/AUCCurve';
import { HalfLifeCurve } from './visualizations/HalfLifeCurve';

// Extend the Window interface to include MathJax
declare global {
    interface Window {
      MathJax: any;
    }
}

// --- Reusable Copy Button ---
const CopyButton: React.FC<{ textToCopy: string, buttonText?: string }> = ({ textToCopy, buttonText = "Copy" }) => {
    const [isCopied, setIsCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-all"
        >
            {isCopied ? <CheckIcon className="w-4 h-4 text-emerald-500" /> : <ClipboardIcon className="w-4 h-4" />}
            {isCopied ? "Copied!" : buttonText}
        </button>
    );
};


// --- Accordion Component ---
interface AccordionProps {
  title: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  headerControls?: React.ReactNode;
}

const Accordion: React.FC<AccordionProps> = ({ title, icon, isOpen, onToggle, children, headerControls }) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  };

  return (
    <div className="border-b border-slate-200 dark:border-slate-700">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={onToggle}
        onKeyDown={handleKeyDown}
        className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800 cursor-pointer"
      >
        <div className="flex items-center gap-3">
            {icon}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{title}</span>
        </div>
        <div className="flex items-center gap-2">
            <div onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>{headerControls}</div>
            <ChevronDownIcon className={`h-5 w-5 text-slate-500 dark:text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>
      {isOpen && <div className="p-4 bg-slate-50 dark:bg-slate-800">{children}</div>}
    </div>
  );
};

// --- Code Snippets Section ---
const CodeSnippetsViewer: React.FC<{ snippets: CodeSnippet[] }> = ({ snippets }) => {
    const [activeLang, setActiveLang] = useState(snippets[0].language);
    const activeSnippet = snippets.find(s => s.language === activeLang);

    return (
        <div>
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 mb-2">
                {snippets.map(snippet => (
                    <button key={snippet.language} onClick={() => setActiveLang(snippet.language)} className={`px-3 py-2 text-sm font-semibold border-b-2 ${activeLang === snippet.language ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
                        {snippet.language}
                    </button>
                ))}
            </div>
            {activeSnippet && (
                <div className="bg-slate-900 rounded-lg relative group mt-3">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <CopyButton textToCopy={activeSnippet.code.trim()} buttonText="Copy Code" />
                    </div>
                    <pre className="p-4 text-sm text-slate-100 overflow-x-auto"><code className={`language-${activeLang.toLowerCase()}`}>{activeSnippet.code.trim()}</code></pre>
                </div>
            )}
        </div>
    );
};

// --- Details Section ---
const categoryColors: { [key in Category]: string } = {
    [Category.EQUATION]: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
    [Category.CONCEPT]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    [Category.HOW_TO]: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    [Category.PARAMETER]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
};

const visualizationMap: { [key: string]: React.FC } = {
    HalfLifeCurve,
    AUCCurve,
};

const DetailsSection: React.FC<{ 
    item: GlossaryItem;
    glossaryData: GlossaryItem[];
    onSelectItem: (item: GlossaryItem) => void;
}> = ({ item, glossaryData, onSelectItem }) => {
    
    useEffect(() => {
        if (item.equation && window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            window.MathJax.typesetPromise();
        }
    }, [item.equation]);

    const VizComponent = item.visualizationComponent ? visualizationMap[item.visualizationComponent] : null;
    const relatedItems = item.relatedIds
      ? item.relatedIds
          .map(id => glossaryData.find(gItem => gItem.id === id))
          .filter((i): i is GlossaryItem => !!i)
      : [];

    return (
      <div className="space-y-6 text-slate-700 dark:text-slate-300">
        <div>
          <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full mb-2 ${categoryColors[item.category]}`}>
              {item.category}
          </span>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{item.term}</h3>
          <p className="mt-2 text-lg italic text-slate-500 dark:text-slate-400">{item.definition}</p>
        </div>
        
        <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
            
            <p className="text-base whitespace-pre-wrap leading-relaxed">{item.details}</p>
        </div>
        
        {item.equation && (
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <div className="flex justify-between items-center mb-3">
                    <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
                        <PillIcon className="w-5 h-5 text-sky-500 -rotate-90" />
                        Equation
                    </h4>
                    <CopyButton textToCopy={item.equation} buttonText="Copy LaTeX"/>
                </div>
                <div className="text-lg text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-900/50 p-4 rounded-md overflow-x-auto">
                    {`$$${item.equation}$$`}
                </div>
            </div>
        )}

        {item.codeSnippets && item.codeSnippets.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">
                    <CodeBracketIcon className="w-5 h-5 text-purple-500" />
                    Code Snippets
                </h4>
                <CodeSnippetsViewer snippets={item.codeSnippets} />
            </div>
        )}

        {item.clinicalRelevance && (
             <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">
                    <UsersIcon className="w-5 h-5 text-emerald-500" />
                    Clinical Relevance
                </h4>
                <p className="text-base whitespace-pre-wrap leading-relaxed bg-emerald-50 dark:bg-emerald-900/30 border-l-4 border-emerald-400 dark:border-emerald-600 p-4 rounded-r-md text-emerald-800 dark:text-emerald-200">{item.clinicalRelevance}</p>
            </div>
        )}

        {VizComponent && (
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">
                    <ChartBarIcon className="w-5 h-5 text-amber-500" />
                    Visualization
                </h4>
                <div className="mt-2 p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-300">
                    <VizComponent />
                </div>
            </div>
        )}

        {relatedItems.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">
                    <LinkIcon className="w-5 h-5 text-rose-500" />
                    Related Terms
                </h4>
                <div className="flex flex-wrap gap-2">
                    {relatedItems.map(relatedItem => (
                        <button
                            key={relatedItem.id}
                            onClick={() => onSelectItem(relatedItem)}
                            className="px-3 py-1 text-sm font-medium bg-slate-200 text-slate-700 rounded-full hover:bg-slate-300 hover:text-slate-900 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 dark:hover:text-white transition-colors"
                        >
                            {relatedItem.term}
                        </button>
                    ))}
                </div>
            </div>
        )}
      </div>
    );
};

// --- Calculator Section ---
const ClearanceCalculator: React.FC = () => {
    const [dose, setDose] = useState('');
    const [auc, setAuc] = useState('');
    const result = (parseFloat(dose) > 0 && parseFloat(auc) > 0) ? (parseFloat(dose) / parseFloat(auc)).toFixed(2) : '---';
    return (
        <div className="space-y-3">
            <InputWithLabel label="Dose (mg)" value={dose} onChange={setDose} placeholder="e.g., 500" />
            <InputWithLabel label="AUC (mg*h/L)" value={auc} onChange={setAuc} placeholder="e.g., 25" />
            <ResultDisplay label="Clearance (L/h)" value={result} />
        </div>
    );
}

const VolumeOfDistributionCalculator: React.FC = () => {
    const [amount, setAmount] = useState('');
    const [concentration, setConcentration] = useState('');
    const result = (parseFloat(amount) > 0 && parseFloat(concentration) > 0) ? (parseFloat(amount) / parseFloat(concentration)).toFixed(2) : '---';
    return (
        <div className="space-y-3">
            <InputWithLabel label="Amount of drug in body (mg)" value={amount} onChange={setAmount} placeholder="e.g., 1000" />
            <InputWithLabel label="Plasma concentration (mg/L)" value={concentration} onChange={setConcentration} placeholder="e.g., 10" />
            <ResultDisplay label="Volume of Distribution (L)" value={result} />
        </div>
    );
}

const HalfLifeCalculator: React.FC = () => {
    const [vd, setVd] = useState('');
    const [cl, setCl] = useState('');
    const result = (parseFloat(vd) > 0 && parseFloat(cl) > 0) ? ((0.693 * parseFloat(vd)) / parseFloat(cl)).toFixed(2) : '---';
    return (
        <div className="space-y-3">
            <InputWithLabel label="Volume of Distribution (L)" value={vd} onChange={setVd} placeholder="e.g., 100" />
            <InputWithLabel label="Clearance (L/h)" value={cl} onChange={setCl} placeholder="e.g., 20" />
            <ResultDisplay label="Half-Life (h)" value={result} />
        </div>
    );
}

const InputWithLabel: React.FC<{ label: string; value: string; onChange: (val: string) => void; placeholder: string; }> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">{label}</label>
        <input type="number" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-slate-800 dark:text-slate-200 shadow-sm focus:border-sky-500 focus:ring-sky-500 sm:text-sm" />
    </div>
);

const ResultDisplay: React.FC<{ label: string; value: string; }> = ({ label, value }) => (
    <div className="!mt-4 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-md">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="text-2xl font-bold text-sky-600 dark:text-sky-400">{value}</p>
    </div>
);


const CalculatorSection: React.FC<{ item: GlossaryItem }> = ({ item }) => {
    switch(item.calculatorComponent) {
        case 'ClearanceCalculator': return <ClearanceCalculator />;
        case 'VolumeOfDistributionCalculator': return <VolumeOfDistributionCalculator />;
        case 'HalfLifeCalculator': return <HalfLifeCalculator />;
        default: return <p className="dark:text-slate-400">No calculator available for this item.</p>;
    }
};

// --- Quiz Section ---
const QuizSection: React.FC<{ quiz: Quiz }> = ({ quiz }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<(number | null)[]>(Array(quiz.questions.length).fill(null));
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleAnswerSelect = (optionIndex: number) => {
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = optionIndex;
        setUserAnswers(newAnswers);
    };

    const handleNext = () => {
        if (currentQuestionIndex < quiz.questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };
    
    const handleSubmit = () => {
        setIsSubmitted(true);
    }
    
    const handleRetry = () => {
        setIsSubmitted(false);
        setCurrentQuestionIndex(0);
        setUserAnswers(Array(quiz.questions.length).fill(null));
    }

    if (isSubmitted) {
        const score = userAnswers.reduce((acc, answer, index) => {
            return answer === quiz.questions[index].correctAnswer ? acc + 1 : acc;
        }, 0);

        return (
            <div className="space-y-4">
                <div className="text-center p-4 bg-white dark:bg-slate-700 rounded-lg shadow">
                    <h3 className="text-lg font-bold dark:text-slate-100">Quiz Results</h3>
                    <p className="text-3xl font-bold text-sky-600 dark:text-sky-400 my-2">{score} / {quiz.questions.length}</p>
                    <p className="text-slate-600 dark:text-slate-300">You've completed the "{quiz.title}" quiz!</p>
                </div>
                 <div className="space-y-3">
                    {quiz.questions.map((q, index) => {
                         const userAnswer = userAnswers[index];
                         const isCorrect = userAnswer === q.correctAnswer;
                         return (
                            <div key={index} className={`p-3 rounded-md ${isCorrect ? 'bg-emerald-50 dark:bg-emerald-900/40' : 'bg-red-50 dark:bg-red-900/40'}`}>
                                <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{index + 1}. {q.question}</p>
                                <p className={`text-xs mt-1 ${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                                    {isCorrect ? `Correct! The answer is "${q.options[q.correctAnswer]}".` : 
                                    `Incorrect. You chose "${userAnswer !== null ? q.options[userAnswer] : 'No answer'}". The correct answer was "${q.options[q.correctAnswer]}".`}
                                </p>
                            </div>
                         );
                    })}
                </div>
                <button onClick={handleRetry} className="w-full text-center py-2 px-4 bg-sky-500 text-white font-semibold rounded-md hover:bg-sky-600 transition-colors">
                    Try Again
                </button>
            </div>
        );
    }


    const currentQuestion = quiz.questions[currentQuestionIndex];

    return (
        <div>
            <div className="mb-4">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
                <h4 className="text-md font-bold text-slate-800 dark:text-slate-200 mt-1">{currentQuestion.question}</h4>
            </div>
            <div className="space-y-2">
                {currentQuestion.options.map((option, index) => (
                    <button
                        key={index}
                        onClick={() => handleAnswerSelect(index)}
                        className={`block w-full text-left p-3 rounded-md border-2 transition-all text-sm
                            ${userAnswers[currentQuestionIndex] === index 
                                ? 'bg-sky-100 dark:bg-sky-900/50 border-sky-500 font-semibold text-sky-800 dark:text-sky-200' 
                                : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 hover:border-sky-400 dark:text-slate-200'
                            }`}
                    >
                        {option}
                    </button>
                ))}
            </div>
            <div className="mt-6 flex justify-between items-center">
                <span className="text-xs text-slate-500 dark:text-slate-400">{userAnswers.filter(a => a !== null).length} / {quiz.questions.length} answered</span>
                {currentQuestionIndex < quiz.questions.length - 1 ? (
                    <button onClick={handleNext} disabled={userAnswers[currentQuestionIndex] === null} className="py-2 px-4 bg-sky-500 text-white font-semibold rounded-md hover:bg-sky-600 disabled:bg-slate-400 dark:disabled:bg-slate-600 transition-colors">
                        Next
                    </button>
                ) : (
                    <button onClick={handleSubmit} disabled={userAnswers.some(a => a === null)} className="py-2 px-4 bg-emerald-500 text-white font-semibold rounded-md hover:bg-emerald-600 disabled:bg-slate-400 dark:disabled:bg-slate-600 transition-colors">
                        Submit Quiz
                    </button>
                )}
            </div>
        </div>
    );
};


// --- AI Assistant Section ---
const AssistantSection: React.FC<{ item: GlossaryItem; apiKey: string }> = ({ item, apiKey }) => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (!item) return;

        const initializeChat = () => {
            if (!apiKey) {
                setMessages([{ role: 'model', text: 'Error: API Key is missing. Please set your Gemini API key in the Settings page.' }]);
                return;
            }
            try {
                const ai = new GoogleGenAI({ apiKey: apiKey as string });
                const newChat = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                      systemInstruction: `You are Dr. Liam, an expert clinical pharmacology and pharmacometrician. You are helpful, friendly, and an expert in pharmacokinetics. The user is currently studying the term "${item.term}". Here is some background information: "${item.details}". Your goal is to help them understand this topic better. Keep your answers concise and clear. Start the conversation by introducing yourself as Dr. Liam and asking what they'd like to know about "${item.term}".`,
                    },
                });
                setChat(newChat);
                setMessages([]);
                
                setIsLoading(true);
                newChat.sendMessage({ message: "Hello" }).then(response => {
                    setMessages([{ role: 'model', text: response.text }]);
                }).catch(err => {
                    console.error("Error initializing chat:", err);
                    const errorMessage = (err.message || '').includes('API key not valid') 
                        ? "Sorry, the provided API key is not valid. Please check it in the Settings page."
                        : "Sorry, I couldn't start our conversation. Please check your configuration and API key.";
                    setMessages([{ role: 'model', text: errorMessage }]);
                }).finally(() => {
                    setIsLoading(false);
                });

            } catch (error) {
                console.error("Failed to initialize GoogleGenAI:", error);
                setMessages([{ role: 'model', text: 'Error: Could not initialize AI Assistant. Is the API key configured correctly?' }]);
            }
        };

        initializeChat();
    }, [item, apiKey]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !chat || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const stream = await chat.sendMessageStream({ message: input });
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', text: '' }]);
            
            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', text: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[60vh] max-h-[700px]">
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white"><SparklesIcon className="w-5 h-5"/></div>}
                        <div className={`max-w-md rounded-lg px-4 py-2 ${msg.role === 'user' ? 'bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-br-none' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="flex items-start gap-3">
                         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white"><SparklesIcon className="w-5 h-5"/></div>
                         <div className="max-w-md rounded-lg px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-bl-none">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-75"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-150"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-300"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask a follow-up question..." 
                    disabled={isLoading}
                    className="flex-1 rounded-full border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-3 text-sm text-slate-800 dark:text-slate-200 shadow-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-sky-500 focus:ring-sky-500 disabled:opacity-50"
                />
                <button type="submit" disabled={isLoading || !input.trim()} className="p-3 rounded-full bg-sky-500 text-white disabled:bg-slate-400 dark:disabled:bg-slate-600 hover:bg-sky-600 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2">
                    <PaperAirplaneIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}

// --- Main Right Panel ---
type OpenSection = 'details' | 'calculator' | 'assistant' | 'quiz';

interface RightPanelProps {
  selectedItem: GlossaryItem | null;
  glossaryData: GlossaryItem[];
  onSelectItem: (item: GlossaryItem) => void;
  visibleTabs: Settings['visibleTabs'];
  apiKey: string;
  onClose?: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({ selectedItem, glossaryData, onSelectItem, visibleTabs, apiKey, onClose }) => {
  const [openSection, setOpenSection] = useState<OpenSection | null>('details');
  const panelRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    setOpenSection('details');
    panelRef.current?.scrollTo(0, 0);
  }, [selectedItem]);

  const toggleSection = (section: OpenSection) => {
    setOpenSection(prev => (prev === section ? null : section));
  };
  
  const handleExportMarkdown = (item: GlossaryItem | null) => {
    if (!item) return;
    const relatedItems = item.relatedIds
      ? item.relatedIds
          .map(id => glossaryData.find(gItem => gItem.id === id))
          .filter((i): i is GlossaryItem => !!i)
          .map(i => i.term).join(', ')
      : '';
      
    const codeSnippetsMarkdown = item.codeSnippets && item.codeSnippets.length > 0
      ? [
          '## Code Snippets',
          ...item.codeSnippets.map(snippet => 
              `### ${snippet.language}\n\`\`\`${snippet.language.toLowerCase()}\n${snippet.code.trim()}\n\`\`\``
          )
        ].join('\n\n')
      : '';

    const content = [
        `# ${item.term}`,
        `> ${item.definition}`,
        `## Details`,
        item.details,
        item.equation ? `## Equation\n\`\`\`latex\n${item.equation}\n\`\`\`` : '',
        codeSnippetsMarkdown,
        item.clinicalRelevance ? `## Clinical Relevance\n${item.clinicalRelevance}` : '',
        relatedItems ? `## Related Terms\n${relatedItems}` : ''
    ].filter(Boolean).join('\n\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.id.replace(/\s+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = (item: GlossaryItem | null) => {
      if (!item) return;

      const printStyles = `
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
          h1 { font-size: 24px; color: #111; border-bottom: 2px solid #eee; padding-bottom: 8px; }
          h2 { font-size: 18px; color: #222; margin-top: 24px; border-bottom: 1px solid #eee; padding-bottom: 4px;}
          h3 { font-size: 16px; color: #333; margin-top: 16px; }
          p { margin: 8px 0; }
          blockquote { border-left: 4px solid #ddd; padding-left: 16px; margin: 16px 0; color: #555; font-style: italic; }
          pre { background-color: #f4f4f4; padding: 12px; border-radius: 4px; white-space: pre-wrap; word-wrap: break-word; }
          code { font-family: 'Courier New', Courier, monospace; }
          @media print { body { -webkit-print-color-adjust: exact; } }
      `;

      const relatedItems = item.relatedIds
        ? item.relatedIds
            .map(id => glossaryData.find(gItem => gItem.id === id))
            .filter((i): i is GlossaryItem => !!i)
            .map(i => i.term).join(', ')
        : '';
        
      const escapeHtml = (unsafe: string) => 
        unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");

      const codeSnippetsHtml = item.codeSnippets && item.codeSnippets.length > 0
        ? `<h2>Code Snippets</h2>` +
          item.codeSnippets.map(snippet => `
              <h3>${snippet.language}</h3>
              <pre><code>${escapeHtml(snippet.code.trim())}</code></pre>
          `).join('')
        : '';

      const content = `
          <html>
              <head>
                  <title>Export: ${item.term}</title>
                  <style>${printStyles}</style>
                  <script>
                    window.MathJax = {
                      tex: {
                        inlineMath: [['$', '$'], ['\\\\(', '\\\\)']],
                        displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']]
                      },
                      svg: {
                        fontCache: 'global'
                      }
                    };
                  </script>
                  <script type="text/javascript" id="MathJax-script" async
                    src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js">
                  </script>
              </head>
              <body>
                  <h1>${item.term}</h1>
                  <blockquote>${item.definition}</blockquote>
                  <h2>Details</h2>
                  <p>${item.details.replace(/\n/g, '<br/>')}</p>
                  ${item.equation ? `<h2>Equation</h2><div>$$${item.equation}$$</div>` : ''}
                  ${codeSnippetsHtml}
                  ${item.clinicalRelevance ? `<h2>Clinical Relevance</h2><p>${item.clinicalRelevance}</p>` : ''}
                  ${relatedItems ? `<h2>Related Terms</h2><p>${relatedItems}</p>` : ''}
              </body>
          </html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
          printWindow.document.write(content);
          printWindow.document.close();
          printWindow.focus();
          // Delay print to ensure styles and MathJax are loaded
          setTimeout(() => {
            printWindow.print();
          }, 1000);
      }
  };

  if (!selectedItem) {
    return (
      <div className="flex h-full items-center justify-center text-center p-8">
        <div>
            <PillIcon className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600" />
            <h2 className="mt-4 text-xl font-semibold text-slate-600 dark:text-slate-300">Select an Item</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Choose a term from the list to see details, use tools, and chat with the AI assistant.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={panelRef}>
        {onClose && (
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10 lg:hidden">
                <button onClick={onClose} className="flex items-center gap-2 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                    <ArrowLongLeftIcon className="w-5 h-5" />
                    Back to Glossary
                </button>
            </div>
        )}
        {visibleTabs.assistant && (
            <Accordion
                title="AI Assistant"
                icon={<SparklesIcon className="h-6 w-6 text-sky-500" />}
                isOpen={openSection === 'assistant'}
                onToggle={() => toggleSection('assistant')}
            >
                <AssistantSection item={selectedItem} apiKey={apiKey} />
            </Accordion>
        )}
        
        {visibleTabs.calculator && selectedItem.calculatorComponent && (
             <Accordion
                title="Interactive Calculator"
                icon={<CalculatorIcon className="h-6 w-6 text-amber-500" />}
                isOpen={openSection === 'calculator'}
                onToggle={() => toggleSection('calculator')}
            >
                <CalculatorSection item={selectedItem} />
            </Accordion>
        )}

        {visibleTabs.quiz && selectedItem.quiz && (
             <Accordion
                title="Knowledge Check"
                icon={<QuizIcon className="h-6 w-6 text-emerald-500" />}
                isOpen={openSection === 'quiz'}
                onToggle={() => toggleSection('quiz')}
            >
                <QuizSection quiz={selectedItem.quiz} />
            </Accordion>
        )}
        
        {visibleTabs.details && (
            <Accordion
                title="Details"
                icon={<BookOpenIcon className="h-6 w-6 text-indigo-500" />}
                isOpen={openSection === 'details'}
                onToggle={() => toggleSection('details')}
                headerControls={
                  <div className="flex items-center gap-1">
                      <button
                          onClick={() => handleExportMarkdown(selectedItem)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                          aria-label="Export as Markdown"
                          title="Export as Markdown"
                      >
                          <DocumentTextIcon className="w-5 h-5" />
                      </button>
                      <button
                          onClick={() => handleExportPdf(selectedItem)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                          aria-label="Export as PDF"
                          title="Export as PDF"
                      >
                          <DocumentArrowDownIcon className="w-5 h-5" />
                      </button>
                  </div>
              }
            >
                <DetailsSection 
                    item={selectedItem} 
                    glossaryData={glossaryData}
                    onSelectItem={onSelectItem}
                />
            </Accordion>
        )}
    </div>
  );
};
