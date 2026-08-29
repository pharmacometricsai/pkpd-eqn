import React from 'react';
import { BeakerIcon, CalculatorIcon, QuizIcon, SparklesIcon } from '../components/Icons';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            About This Resource
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            Your comprehensive interactive knowledge base for mastering clinical pharmacology and pharmacometrics.
          </p>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">What is this toolkit?</h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
              The Clinical Pharmacology & Pharmacometrics Resource is designed for students, researchers, and professionals 
              who need quick access to accurate information. Whether you're studying for an exam, 
              working on research, or need to make clinical calculations, this tool provides everything you need 
              in one place.
            </p>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              Each term in our glossary comes with detailed explanations, relevant equations, interactive calculators, 
              and knowledge check quizzes to help reinforce your understanding.
            </p>
          </section>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <BeakerIcon className="w-6 h-6 text-purple-600 dark:text-purple-400 mr-2" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Comprehensive Glossary</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Detailed definitions and explanations of key terms, concepts, 
                and parameters with real-world context.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <CalculatorIcon className="w-6 h-6 text-sky-600 dark:text-sky-400 mr-2" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Interactive Calculators</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Real-time calculators for clearance, volume of distribution, half-life, 
                and other essential PK parameters.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <QuizIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mr-2" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Knowledge Checks</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Test your understanding with carefully crafted quizzes that provide 
                immediate feedback and detailed explanations.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <SparklesIcon className="w-6 h-6 text-orange-600 dark:text-orange-400 mr-2" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">AI Assistant</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Get personalized explanations and answers to your questions with our 
                AI-powered assistant specialized in pharmacometrics.
              </p>
            </div>
          </div>

          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">How to use this toolkit</h2>
            <ol className="list-decimal list-inside space-y-2 text-slate-700 dark:text-slate-300">
              <li>Browse the glossary or use the search function to find specific terms</li>
              <li>Click on any term card to view detailed information in the right panel</li>
              <li>Use interactive calculators to perform real-time calculations</li>
              <li>Take knowledge check quizzes to test and reinforce your understanding</li>
              <li>Ask the AI assistant for personalized explanations and clarifications</li>
            </ol>
          </section>

          <section className="bg-sky-50 dark:bg-sky-900/40 rounded-lg p-6 border border-sky-200 dark:border-sky-800">
            <h2 className="text-xl font-semibold text-sky-900 dark:text-sky-200 mb-3">Educational Purpose</h2>
            <p className="text-sky-800 dark:text-sky-300 text-sm leading-relaxed">
              This toolkit is designed for educational purposes and should not be used as a substitute 
              for professional medical advice, diagnosis, or treatment. Always consult with qualified 
              healthcare professionals for clinical decisions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
