
import React, { useEffect, useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { MoodEntry } from '../types';

const MoodTrackerView: React.FC = () => {
  const [history, setHistory] = useState<MoodEntry[]>([]);

  useEffect(() => {
    const data = GeminiService.getMoodHistory();
    setHistory(data);
  }, []);

  const getEmoji = (score: number) => {
    if (score >= 9) return '🤩';
    if (score >= 7) return '😊';
    if (score >= 5) return '😐';
    if (score >= 3) return '😔';
    return '😭';
  };

  const getMoodColor = (score: number) => {
    if (score >= 9) return 'bg-yellow-400';
    if (score >= 7) return 'bg-green-400';
    if (score >= 5) return 'bg-blue-400';
    if (score >= 3) return 'bg-orange-400';
    return 'bg-red-500';
  };

  const averageScore = history.length > 0 
    ? (history.reduce((acc, curr) => acc + curr.score, 0) / history.length).toFixed(1)
    : 0;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl overflow-hidden p-6 border border-gray-100">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-gray-800 flex justify-center items-center gap-2">
          <i className="fas fa-chart-line text-indigo-600"></i> Emotional Pulse
        </h2>
        <p className="text-gray-500 mt-2">Visualizing your journey towards happiness.</p>
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <i className="fas fa-calendar-alt text-5xl text-gray-300 mb-4"></i>
          <p className="text-gray-400 font-medium">No mood data yet.<br/>Start a chat session to track your feelings!</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-8 pr-2">
          {/* Summary Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-indigo-50 p-6 rounded-2xl flex flex-col items-center justify-center">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Average Vibe</span>
              <div className="text-5xl font-black text-indigo-700 flex items-baseline gap-2">
                {averageScore}
                <span className="text-lg font-normal text-indigo-400">/ 10</span>
              </div>
            </div>
            <div className="bg-purple-50 p-6 rounded-2xl flex flex-col items-center justify-center">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-1">Recent Trend</span>
              <div className="text-3xl font-black text-purple-700 flex items-center gap-3">
                {getEmoji(history[history.length - 1].score)}
                <span className="capitalize">{history[history.length - 1].label}</span>
              </div>
            </div>
          </div>

          {/* Visualization - Simple Bar Chart */}
          <div className="bg-slate-900 p-6 rounded-2xl">
            <div className="flex items-end justify-between h-40 gap-1">
              {history.slice(-15).map((entry, i) => (
                <div key={i} className="flex-1 flex flex-col items-center group relative">
                  <div 
                    className={`${getMoodColor(entry.score)} w-full rounded-t-sm transition-all hover:brightness-110 cursor-help`}
                    style={{ height: `${entry.score * 10}%` }}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:block bg-white text-gray-900 text-[10px] p-2 rounded shadow-xl border border-gray-100 w-32 z-50">
                      <p className="font-bold">{entry.label} ({entry.score}/10)</p>
                      <p className="opacity-70">{new Date(entry.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              <span>Oldest</span>
              <span>Timeline of Feelings</span>
              <span>Newest</span>
            </div>
          </div>

          {/* History List */}
          <div className="space-y-4">
            <h3 className="font-bold text-gray-700 uppercase tracking-tighter text-sm px-2">Recent Reflections</h3>
            <div className="space-y-3">
              {[...history].reverse().slice(0, 10).map((entry, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 ${getMoodColor(entry.score)} bg-opacity-20`}>
                    {getEmoji(entry.score)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800 capitalize">{entry.label}</span>
                      <span className="text-[10px] text-gray-400 font-medium">{new Date(entry.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 italic mt-1 leading-snug">"{entry.note}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-100">
        <button 
          onClick={() => {
            if(confirm("Clear your emotional pulse history?")) {
              localStorage.removeItem('serenity_pulse_mood_history');
              setHistory([]);
            }
          }}
          className="text-xs font-bold text-red-400 hover:text-red-600 transition-colors uppercase tracking-widest flex items-center gap-1"
        >
          <i className="fas fa-trash-alt"></i> Reset History
        </button>
      </div>
    </div>
  );
};

export default MoodTrackerView;
