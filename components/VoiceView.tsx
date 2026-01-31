
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { decodeBase64, encodeBase64, decodeAudioData } from '../services/geminiService';

const VoiceView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopAllAudio = useCallback(() => {
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const startSession = async () => {
    setIsConnecting(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: 'You are Serenity Pulse, an empathetic and energetic voice therapist. Talk through feelings with the user. Be warm but also ask tough honest questions if they are being one-sided. Keep your energy high and positive.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const base64 = encodeBase64(new Uint8Array(int16.buffer));
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.inputTranscription) {
              setTranscript(prev => [...prev, `You: ${msg.serverContent?.inputTranscription?.text}`].slice(-5));
            }
            if (msg.serverContent?.outputTranscription) {
              setTranscript(prev => [...prev, `Serenity: ${msg.serverContent?.outputTranscription?.text}`].slice(-5));
            }

            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (msg.serverContent?.interrupted) {
              stopAllAudio();
            }
          },
          onclose: () => setIsActive(false),
          onerror: (e) => console.error("Voice Error:", e)
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    stopAllAudio();
    setIsActive(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl overflow-hidden items-center justify-center p-8 space-y-8 bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-indigo-900 mb-2">Voice Therapy</h2>
        <p className="text-gray-600">Speak naturally, I'm listening with my heart.</p>
      </div>

      <div className="relative">
        <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-indigo-600 scale-110 shadow-2xl' : 'bg-gray-200'}`}>
          {isActive && (
             <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-25"></div>
          )}
          <i className={`fas ${isActive ? 'fa-microphone text-white text-6xl' : 'fa-microphone-slash text-gray-400 text-6xl'}`}></i>
        </div>
      </div>

      <div className="w-full max-w-md bg-white/50 p-4 rounded-xl min-h-[120px] flex flex-col justify-end space-y-1">
        {transcript.map((line, i) => (
          <p key={i} className={`text-sm ${line.startsWith('You') ? 'text-indigo-600 font-medium text-right' : 'text-purple-600 italic'}`}>
            {line}
          </p>
        ))}
        {!isActive && !isConnecting && <p className="text-gray-400 text-center italic">Ready to talk when you are...</p>}
        {isConnecting && <p className="text-indigo-400 text-center animate-pulse">Connecting to Serenity...</p>}
      </div>

      <button
        onClick={isActive ? stopSession : startSession}
        disabled={isConnecting}
        className={`px-12 py-4 rounded-full text-xl font-bold transition-all shadow-lg active:scale-95 ${
          isActive 
            ? 'bg-red-500 hover:bg-red-600 text-white' 
            : 'bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-indigo-300'
        }`}
      >
        {isConnecting ? 'Starting...' : isActive ? 'End Session' : 'Start Talking'}
      </button>
    </div>
  );
};

export default VoiceView;
