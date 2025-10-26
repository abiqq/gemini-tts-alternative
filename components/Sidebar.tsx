import React from 'react';
import { SynthesisMode } from '../types';
import { SingleSpeakerIcon, MultiSpeakerIcon, KeyIcon, FeedbackIcon, BrandIcon, CloseIcon } from './Icons';

interface SidebarProps {
  mode: SynthesisMode;
  setMode: (mode: SynthesisMode) => void;
  onClearApiKey: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ mode, setMode, onClearApiKey, isOpen, onClose }) => {
  const NavButton = ({ 
      targetMode, 
      icon, 
      label 
  }: { 
      targetMode: SynthesisMode, 
      icon: React.ReactNode,
      label: string 
  }) => (
    <button
      onClick={() => setMode(targetMode)}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
        mode === targetMode
          ? 'bg-stone-600/10 text-stone-800'
          : 'text-stone-600 hover:bg-stone-600/5 hover:text-stone-800'
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </button>
  );
  
  const sidebarContent = (
    <div className="p-5 flex flex-col justify-between h-full text-stone-800">
        <div>
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center">
                    <div className="bg-amber-800/20 p-2 rounded-lg"><BrandIcon /></div>
                    <h1 className="ml-3 text-xl font-bold">Gemini TTS</h1>
                </div>
                <button onClick={onClose} className="md:hidden text-stone-500 hover:text-stone-800">
                    <CloseIcon />
                </button>
            </div>
            <nav className="space-y-2">
                <NavButton targetMode={SynthesisMode.Single} icon={<SingleSpeakerIcon />} label="Single Speaker" />
                <NavButton targetMode={SynthesisMode.Multi} icon={<MultiSpeakerIcon />} label="Multi-Speaker" />
            </nav>
        </div>
        
        <div className="space-y-2">
            <button
            onClick={onClearApiKey}
            className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-stone-600 hover:bg-stone-600/5 hover:text-stone-800"
            >
            <KeyIcon />
            <span className="ml-3">Change API Key</span>
            </button>
            <a
            href="mailto:abiq@rommiui.com"
            className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-stone-600 hover:bg-stone-600/5 hover:text-stone-800"
            >
            <FeedbackIcon />
            <span className="ml-3">Send Feedback</span>
            </a>
            <div className="pt-4 text-center text-xs text-stone-500">
                <p>
                    Dibuat oleh{' '}
                    <a
                    href="https://instagram.com/ab.iqqq"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-800 hover:text-amber-700 transition-colors"
                    >
                    @ab.iqqq
                    </a>
                </p>
            </div>
        </div>
    </div>
  );

  return (
    <>
        {/* Mobile Sidebar */}
        <aside 
            className={`fixed top-0 left-0 h-full w-64 bg-[#FBF6EE]/90 backdrop-blur-md border-r border-stone-200 z-40 transform transition-transform duration-300 ease-in-out md:hidden ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
            {sidebarContent}
        </aside>
        {isOpen && <div onClick={onClose} className="fixed inset-0 bg-black/40 z-30 md:hidden"></div>}

        {/* Desktop Sidebar */}
        <aside className="fixed top-0 left-0 h-full w-64 bg-[#fdfbf7]/60 backdrop-blur-sm border-r border-stone-200 flex-col justify-between hidden md:flex">
            {sidebarContent}
        </aside>
    </>
  );
};

export default Sidebar;