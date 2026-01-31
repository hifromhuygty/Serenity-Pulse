
import React, { useState } from 'react';
import { AppMode } from './types';
import ChatView from './components/ChatView';
import VoiceView from './components/VoiceView';
import DeepThoughtView from './components/DeepThoughtView';
import QuickPulseView from './components/QuickPulseView';
import MoodTrackerView from './components/MoodTrackerView';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.CHAT);

  const renderContent = () => {
    switch (mode) {
      case AppMode.CHAT: return <ChatView />;
      case AppMode.VOICE: return <VoiceView />;
      case AppMode.DEEP_THOUGHT: return <DeepThoughtView />;
      case AppMode.QUICK_PULSE: return <QuickPulseView />;
      case AppMode.MOOD_TRACKER: return <MoodTrackerView />;
      default: return <ChatView />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-screen flex flex-col p-4 md:p-8">
      <header className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg rotate-3">
            <i className="fas fa-heart-pulse text-white text-2xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Serenity Pulse</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">Transforming Sad into Happy</p>
          </div>
        </div>

        <nav className="flex bg-white p-1 rounded-full shadow-md border border-gray-100 overflow-x-auto max-w-full">
          {[
            { id: AppMode.CHAT, icon: 'fa-comments', label: 'Chat' },
            { id: AppMode.VOICE, icon: 'fa-microphone', label: 'Voice' },
            { id: AppMode.DEEP_THOUGHT, icon: 'fa-brain', label: 'Deep' },
            { id: AppMode.QUICK_PULSE, icon: 'fa-bolt', label: 'Quick' },
            { id: AppMode.MOOD_TRACKER, icon: 'fa-chart-line', label: 'Pulse' },
          ].map((nav) => (
            <button
              key={nav.id}
              onClick={() => setMode(nav.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-semibold whitespace-nowrap ${
                mode === nav.id 
                  ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
              }`}
            >
              <i className={`fas ${nav.icon}`}></i>
              <span className="hidden sm:inline">{nav.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 min-h-0 relative">
        <div className="absolute inset-0">
          {renderContent()}
        </div>
      </main>

      <footer className="mt-6 text-center text-gray-400 text-xs">
        <p>&copy; {new Date().getFullYear()} Serenity Pulse - Powered by Gemini Intelligence</p>
      </footer>
    </div>
  );
};

export default App;
