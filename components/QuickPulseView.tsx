
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const QuickPulseView: React.FC = () => {
  const [mood, setMood] = useState('');
  const [boost, setBoost] = useState('');
  const [loading, setLoading] = useState(false);

  const getBoost = async (m: string) => {
    setLoading(true);
    try {
      const response = await GeminiService.quickCheckIn(`I am feeling ${m} right now.`);
      setBoost(response);
    } catch (err) {
      setBoost("You are amazing! No matter what!");
    } finally {
      setLoading(false);
    }
  };

  const moods = [
    { label: 'Sad', icon: 'fa-sad-tear', color: 'bg-blue-100 text-blue-600 border-blue-200' },
    { label: 'Angry', icon: 'fa-angry', color: 'bg-red-100 text-red-600 border-red-200' },
    { label: 'Tired', icon: 'fa-tired', color: 'bg-amber-100 text-amber-600 border-amber-200' },
    { label: 'Anxious', icon: 'fa-grimace', color: 'bg-purple-100 text-purple-600 border-purple-200' },
  ];

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl overflow-hidden p-6 border-4 border-yellow-400">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-gray-800 uppercase italic">Instant Joy Pulse!</h2>
        <p className="text-gray-500">Need a quick pick-me-up? Pick how you feel!</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {moods.map((m) => (
          <button
            key={m.label}
            onClick={() => getBoost(m.label)}
            disabled={loading}
            className={`p-4 rounded-2xl border-2 transition-all active:scale-95 flex flex-col items-center gap-2 ${m.color} hover:shadow-md`}
          >
            <i className={`fas ${m.icon} text-3xl`}></i>
            <span className="font-bold">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-yellow-50 rounded-2xl relative overflow-hidden">
        {loading ? (
          <div className="animate-pulse flex flex-col items-center">
            <div className="w-12 h-12 bg-yellow-200 rounded-full mb-2"></div>
            <div className="h-4 w-32 bg-yellow-200 rounded"></div>
          </div>
        ) : boost ? (
          <div className="animate-bounce-slow">
            <h3 className="text-2xl font-black text-indigo-700 mb-2">HEY! LISTEN!</h3>
            <p className="text-xl text-gray-800 font-medium italic">"{boost}"</p>
          </div>
        ) : (
          <p className="text-gray-400 italic">Select a mood to get your spark back!</p>
        )}
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default QuickPulseView;
