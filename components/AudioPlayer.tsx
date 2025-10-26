import React, { useState, useRef, useEffect } from 'react';
import { PlayIcon, PauseIcon, DownloadIcon } from './Icons';

interface AudioPlayerProps {
  audioUrl: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const setAudioData = () => {
      setDuration(audio.duration);
      setCurrentTime(audio.currentTime);
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleEnded);

    // Auto-play when new audio is generated
    audio.play().then(() => setIsPlaying(true)).catch(e => console.error("Autoplay failed:", e));


    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioUrl]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
        audioRef.current.currentTime = Number(e.target.value);
        setCurrentTime(Number(e.target.value));
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-stone-100/70 border border-stone-200 p-4 rounded-lg flex items-center space-x-4">
      <audio ref={audioRef} src={audioUrl} preload="metadata"></audio>
      
      <button 
        onClick={togglePlayPause} 
        className="text-white p-2 bg-[#D2B48C] hover:bg-amber-600 rounded-full transition-colors"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      <div className="flex items-center space-x-2 flex-grow">
        <span className="text-xs text-stone-600 w-10 text-center">{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration}
          value={currentTime}
          onChange={handleProgressChange}
          className="w-full h-1 bg-stone-300 rounded-lg appearance-none cursor-pointer accent-amber-800"
        />
        <span className="text-xs text-stone-600 w-10 text-center">{formatTime(duration)}</span>
      </div>

      <a
        href={audioUrl}
        download="gemini-tts-audio.wav"
        className="text-stone-700 p-2 bg-stone-200 hover:bg-stone-300 rounded-full transition-colors"
        aria-label="Download audio"
      >
        <DownloadIcon />
      </a>
    </div>
  );
};

export default AudioPlayer;