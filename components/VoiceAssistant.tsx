
import React, { useState, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { Habit, VoiceStatus, UserStats } from '../types';
import { Mic, MicOff, Waves, X, Sparkle } from 'lucide-react';

interface VoiceAssistantProps {
  habits: Habit[];
  userStats: UserStats;
  onToggleHabit: (id: string, date: string) => void;
  onAddHabit: (name: string, color?: string) => void;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ habits, userStats, onToggleHabit, onAddHabit }) => {
  const [status, setStatus] = useState<VoiceStatus>(VoiceStatus.IDLE);
  const [isOpen, setIsOpen] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  // Manual implementation of decode for Base64 strings to bytes as per guidelines
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  // Manual implementation of encode for bytes to Base64 strings as per guidelines
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  // Manual implementation of audio decoding for raw PCM streams as per guidelines
  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  };

  // Creates an audio blob for streaming to the Live API as per guidelines
  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) int16[i] = data[i] * 32768;
    return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
  };

  const connectVoice = async () => {
    if (status !== VoiceStatus.IDLE) return;
    setStatus(VoiceStatus.CONNECTING);
    try {
      // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      if (!outputAudioContextRef.current) outputAudioContextRef.current = new AudioContext({ sampleRate: 24000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus(VoiceStatus.LISTENING);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              // Use sessionPromise.then to ensure data is sent to the resolved session and avoid race conditions or stale closures
              sessionPromise.then(session => session.sendRealtimeInput({ media: createBlob(inputData) }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                source.stop();
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
              setTranscription('');
              return;
            }

            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              setStatus(VoiceStatus.SPEAKING);
              const outCtx = outputAudioContextRef.current!;
              // Track end time of audio queue for gapless playback as per guidelines
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const buffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              source.onended = () => { 
                sourcesRef.current.delete(source); 
                if (sourcesRef.current.size === 0) setStatus(VoiceStatus.LISTENING); 
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          },
          // Added required onerror callback as per guidelines
          onerror: (e: ErrorEvent) => {
            console.error('Voice Assistant Error:', e);
            setStatus(VoiceStatus.ERROR);
          },
          onclose: () => setStatus(VoiceStatus.IDLE)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are Zenith, a mystical mentor for a seeker at Level ${userStats.level}. You speak poetically but concisely. Acknowledge their "Soul Energy" of ${userStats.totalSoulEnergy} points. Encourage them to reach Level ${userStats.level + 1}.`,
          outputAudioTranscription: {},
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) { setStatus(VoiceStatus.ERROR); }
  };

  const toggleAssistant = () => {
    if (isOpen) {
      if (sessionRef.current) sessionRef.current.close();
      setIsOpen(false);
    } else {
      setIsOpen(true);
      connectVoice();
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-10 right-6 md:right-10 z-[100]">
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[calc(100vw-48px)] max-w-[320px] glass-card rounded-[2.5rem] p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-500 shadow-indigo-500/10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${status === VoiceStatus.SPEAKING ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`} />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{status} Mode</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-600 hover:text-white transition-colors"><X size={18} /></button>
          </div>
          <div className="text-center">
            <div className="relative inline-block mb-4">
               <Waves className={`mx-auto text-indigo-400 ${status === VoiceStatus.SPEAKING ? 'animate-bounce' : 'animate-pulse'}`} size={40} />
               <Sparkle size={14} className="absolute -top-1 -right-1 text-amber-400 animate-spin-slow" />
            </div>
            <p className="text-sm text-slate-100 italic font-bold leading-relaxed">
                {transcription || "Zenith is here. Speak your intention."}
            </p>
          </div>
        </div>
      )}
      <button 
        onClick={toggleAssistant}
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${isOpen ? 'bg-slate-800 scale-90' : 'bg-white hover:scale-110 active:scale-95 shadow-white/10'}`}
      >
        {isOpen ? <MicOff size={28} className="text-indigo-400" /> : <Mic size={28} className="text-indigo-600" />}
      </button>
    </div>
  );
};

export default VoiceAssistant;
