
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const DeepThoughtView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const handleAnalyze = async () => {
    if (!prompt.trim() || isThinking) return;
    setIsThinking(true);
    setResponse('');
    try {
      const result = await GeminiService.deepAnalysis(prompt);
      setResponse(result);
    } catch (err) {
      setResponse("Something went wrong with my deep reflection. Let's try to focus on one specific thought first.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl overflow-hidden p-6 bg-indigo-900 text-white">
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <i className="fas fa-brain text-indigo-300"></i> Deep Reflection
        </h2>
        <p className="text-indigo-200 mt-2">Use this mode for complex situations where you feel stuck and need a deep dive into your psyche.</p>
      </div>

      <div className="flex-1 flex flex-col space-y-4 overflow-y-auto">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your situation in detail... How are you feeling? What happened? What are your deepest fears or hopes?"
          className="w-full bg-indigo-800 border border-indigo-700 rounded-xl p-4 min-h-[150px] text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-indigo-400"
        />

        <button
          onClick={handleAnalyze}
          disabled={isThinking || !prompt.trim()}
          className="bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isThinking ? (
            <>
              <i className="fas fa-spinner animate-spin"></i> Reflecting Deeply...
            </>
          ) : (
            <>
              <i className="fas fa-sparkles"></i> Begin Analysis
            </>
          )}
        </button>

        {response && (
          <div className="bg-indigo-800/50 border border-indigo-700 p-6 rounded-xl animate-fade-in">
            <h3 className="text-indigo-300 font-bold mb-3 uppercase tracking-wider text-xs flex items-center gap-2">
              <i className="fas fa-lightbulb"></i> Insights
            </h3>
            <div className="prose prose-invert max-w-none whitespace-pre-wrap leading-relaxed text-indigo-50">
              {response}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeepThoughtView;
