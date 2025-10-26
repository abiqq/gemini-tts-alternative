import React from 'react';
import { Speaker, VoiceName } from '../types';

interface SpeakerCardProps {
    speaker: Speaker;
    onUpdate: (id: string, field: 'name' | 'voice', value: string) => void;
    onRemove: (id: string) => void;
    isRemoveDisabled: boolean;
}

const SpeakerCard: React.FC<SpeakerCardProps> = ({ speaker, onUpdate, onRemove, isRemoveDisabled }) => {
    return (
        <div className="relative p-4 bg-stone-50/50 rounded-lg border border-stone-200 transition-all hover:border-amber-700/50 hover:shadow-sm">
            <div className="space-y-3">
                <div>
                    <label htmlFor={`speaker-name-${speaker.id}`} className="block text-xs font-medium text-stone-600 mb-1">
                        Speaker Name
                    </label>
                    <input
                        id={`speaker-name-${speaker.id}`}
                        type="text"
                        value={speaker.name}
                        onChange={(e) => onUpdate(speaker.id, 'name', e.target.value)}
                        className="w-full bg-white border-stone-300 text-stone-800 rounded-md p-2 focus:ring-1 focus:ring-amber-800 focus:border-amber-800 text-sm transition"
                    />
                </div>
                 <div>
                    <label htmlFor={`speaker-voice-${speaker.id}`} className="block text-xs font-medium text-stone-600 mb-1">
                        Voice
                    </label>
                    <select
                        id={`speaker-voice-${speaker.id}`}
                        value={speaker.voice}
                        onChange={(e) => onUpdate(speaker.id, 'voice', e.target.value)}
                        className="w-full bg-white border-stone-300 text-stone-800 rounded-md p-2 focus:ring-1 focus:ring-amber-800 focus:border-amber-800 text-sm transition"
                    >
                        {Object.values(VoiceName).map((v) => (
                            <option key={v} value={v} className="bg-white">{v}</option>
                        ))}
                    </select>
                </div>
            </div>
            {!isRemoveDisabled && (
                <button
                    onClick={() => onRemove(speaker.id)}
                    disabled={isRemoveDisabled}
                    className="absolute top-1 right-1 p-1 text-gray-500 hover:text-red-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                    aria-label="Remove Speaker"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
    );
};

export default SpeakerCard;