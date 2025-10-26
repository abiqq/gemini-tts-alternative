import React, { useState } from 'react';

interface ApiKeyModalProps {
  onSave: (apiKey: string) => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSave }) => {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onSave(apiKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-800 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#fdfbf7]/90 backdrop-blur-xl border border-stone-200 rounded-2xl shadow-2xl p-8 max-w-md w-full m-4 animate-fade-in">
        <h2 className="text-2xl font-bold text-stone-800 mb-4">Enter Your API Key</h2>
        <p className="text-stone-600 mb-6">
          To use Gemini TTS Studio Pro, please provide your Google AI API key. Your key is stored only in your browser's local storage.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="apiKey" className="sr-only">
              API Key
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-stone-50 border border-stone-300 text-stone-800 rounded-md p-3 focus:ring-2 focus:ring-amber-800 focus:border-amber-800 transition-all placeholder-stone-400"
              placeholder="Enter your API key here..."
              required
            />
          </div>
          <p className="text-xs text-stone-500 mb-6">
            You can get your API key from{' '}
            <a
              href="https://ai.google.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-800 hover:underline"
            >
              Google AI Studio
            </a>.
          </p>
          <button
            type="submit"
            className="w-full bg-[#D2B48C] hover:bg-amber-600 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md shadow-amber-900/20"
          >
            Save & Start Generating
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;