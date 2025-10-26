import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SynthesisMode, VoiceName, Speaker } from './types';
import { generateSingleSpeakerSpeech, generateMultiSpeakerSpeech } from './services/geminiService';
import { decode, createWavBlob } from './utils/audio';
import LoadingSpinner from './components/LoadingSpinner';
import ApiKeyModal from './components/ApiKeyModal';
import SpeakerCard from './components/SpeakerCard';
import Sidebar from './components/Sidebar';
import AudioPlayer from './components/AudioPlayer';
import { MenuIcon } from './components/Icons';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(() => localStorage.getItem('gemini-api-key'));
  const [mode, setMode] = useState<SynthesisMode>(SynthesisMode.Single);
  const [text, setText] = useState<string>('');
  const [singleSpeakerStyle, setSingleSpeakerStyle] = useState<string>('');
  const [multiSpeakerStyle, setMultiSpeakerStyle] = useState<string>('');
  const [voice, setVoice] = useState<VoiceName>(VoiceName.Zephyr);
  const [speakers, setSpeakers] = useState<Speaker[]>([
    { id: '1', name: 'Joe', voice: VoiceName.Kore },
    { id: '2', name: 'Jane', voice: VoiceName.Puck },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (generatedAudioUrl) {
        URL.revokeObjectURL(generatedAudioUrl);
      }
    };
  }, [generatedAudioUrl]);

  const handleSaveApiKey = (key: string) => {
    if (key.trim()) {
      localStorage.setItem('gemini-api-key', key.trim());
      setApiKey(key.trim());
    }
  };

  const handleClearApiKey = () => {
    localStorage.removeItem('gemini-api-key');
    setApiKey(null);
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      setError('API Key is not set.');
      return;
    }
    if (!text.trim()) {
      setError('Please enter some text.');
      return;
    }
    setIsLoading(true);
    setError(null);
    if (generatedAudioUrl) {
      URL.revokeObjectURL(generatedAudioUrl);
      setGeneratedAudioUrl(null);
    }

    try {
      let audioData: string;
      if (mode === SynthesisMode.Single) {
        const prompt = singleSpeakerStyle ? `${singleSpeakerStyle}: ${text}` : text;
        audioData = await generateSingleSpeakerSpeech(prompt, voice, apiKey);
      } else {
        if (speakers.length < 2) {
          throw new Error("Multi-speaker mode requires at least two speakers.");
        }
        audioData = await generateMultiSpeakerSpeech(text, speakers, multiSpeakerStyle, apiKey);
      }
      
      const decodedBytes = decode(audioData);
      const wavBlob = createWavBlob(decodedBytes, 24000);
      const url = URL.createObjectURL(wavBlob);
      setGeneratedAudioUrl(url);

    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || 'An unexpected error occurred.';
      if (errorMessage.toLowerCase().includes('api key not valid') || errorMessage.toLowerCase().includes('permission denied')) {
        setError('Your API key is not valid or has expired. Please check and re-enter it.');
        handleClearApiKey();
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const addExampleDialogue = () => {
      const example = `${speakers[0]?.name || 'SpeakerA'}: How's it going today ${speakers[1]?.name || 'SpeakerB'}?\n${speakers[1]?.name || 'SpeakerB'}: Not too bad, how about you?`;
      setText(example);
  }

  const addSpeaker = () => {
    setSpeakers([
      ...speakers,
      { id: Date.now().toString(), name: `Speaker ${speakers.length + 1}`, voice: VoiceName.Zephyr },
    ]);
  };

  const removeSpeaker = (id: string) => {
    setSpeakers(speakers.filter((s) => s.id !== id));
  };

  const updateSpeaker = (id: string, field: 'name' | 'voice', value: string) => {
    setSpeakers(
      speakers.map((s) => (s.id === id ? { ...s, [field]: value as VoiceName } : s))
    );
  };
  
  if (!apiKey) {
    return <ApiKeyModal onSave={handleSaveApiKey} />;
  }

  const renderSingleSpeakerMode = () => (
    <div className="space-y-6 animate-fade-in">
       <div>
        <label htmlFor="style" className="block text-sm font-medium text-gray-600 mb-2">
          Style Instruction (Optional)
        </label>
        <input
          id="style"
          type="text"
          className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all placeholder-stone-400"
          placeholder="e.g., Say cheerfully"
          value={singleSpeakerStyle}
          onChange={(e) => setSingleSpeakerStyle(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="voice" className="block text-sm font-medium text-gray-600 mb-2">
          Voice
        </label>
        <select
          id="voice"
          value={voice}
          onChange={(e) => setVoice(e.target.value as VoiceName)}
          className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all"
        >
          {Object.values(VoiceName).map((v) => (
            <option key={v} value={v} className="bg-white">{v}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="text" className="block text-sm font-medium text-gray-600 mb-2">
          Text to Synthesize
        </label>
        <textarea
          id="text"
          rows={8}
          className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all placeholder-stone-400"
          placeholder="Enter text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
    </div>
  );

  const renderMultiSpeakerMode = () => (
    <div className="space-y-6 animate-fade-in">
      <div>
          <h3 className="text-lg font-semibold text-stone-700 mb-4">Configure Speakers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {speakers.map((s) => (
                  <SpeakerCard 
                    key={s.id}
                    speaker={s}
                    onUpdate={updateSpeaker}
                    onRemove={removeSpeaker}
                    isRemoveDisabled={speakers.length <= 2}
                  />
              ))}
          </div>
          <button 
            onClick={addSpeaker} 
            className="w-full text-sm text-amber-800 hover:text-amber-700 transition-colors py-2 border-2 border-dashed border-stone-300 hover:border-amber-700 rounded-lg"
          >
              + Add Another Speaker
          </button>
      </div>
       <div>
        <label htmlFor="style-multi" className="block text-sm font-medium text-gray-600 mb-2">
          Style Instruction (Optional)
        </label>
        <input
          id="style-multi"
          type="text"
          className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all placeholder-stone-400"
          placeholder="e.g., A dramatic argument"
          value={multiSpeakerStyle}
          onChange={(e) => setMultiSpeakerStyle(e.target.value)}
        />
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
            <label htmlFor="text-multi" className="block text-sm font-medium text-gray-600">
              Dialogue
            </label>
            <button onClick={addExampleDialogue} className="px-3 py-1 text-xs bg-stone-600/10 text-amber-800 rounded-md hover:bg-stone-600/20 transition-colors">Add Example</button>
        </div>
        <textarea
          id="text-multi"
          rows={8}
          className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all placeholder-stone-400"
          placeholder={`Enter dialogue with speaker names on each line...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <Sidebar 
        mode={mode} 
        setMode={(m) => { setMode(m); setIsMobileSidebarOpen(false); }} 
        onClearApiKey={handleClearApiKey}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 md:ml-64">
          <div className="w-full max-w-3xl mx-auto">
              <header className="relative text-center mb-8">
                  <button onClick={() => setIsMobileSidebarOpen(true)} className="md:hidden absolute left-0 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black p-2">
                      <MenuIcon />
                  </button>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-800 tracking-tight">Gemini TTS Studio Pro</h1>
                  <p className="mt-2 text-lg text-stone-600">Transform text into lifelike speech with advanced controls.</p>
              </header>

              <main className="bg-[#fdfbf7]/80 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-lg border border-stone-200">
                  <div className="transition-opacity duration-500">
                    {mode === SynthesisMode.Single ? renderSingleSpeakerMode() : renderMultiSpeakerMode()}
                  </div>

                  {error && (
                      <div className="mt-6 bg-red-100 text-red-800 p-3 rounded-md text-sm border border-red-200 animate-fade-in">
                          <span className="font-semibold">Error:</span> {error}
                      </div>
                  )}
                  
                  <div className="mt-8">
                      <button
                          onClick={handleGenerate}
                          disabled={isLoading}
                          className="w-full flex items-center justify-center bg-[#D2B48C] hover:bg-amber-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-md shadow-amber-900/20"
                      >
                          {isLoading ? <LoadingSpinner /> : 'Generate Audio'}
                      </button>
                  </div>

                  {generatedAudioUrl && !isLoading && (
                    <div className="mt-8 animate-fade-in">
                        <AudioPlayer audioUrl={generatedAudioUrl} />
                    </div>
                  )}

              </main>
          </div>
      </div>
    </div>
  );
};

export default App;