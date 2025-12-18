import React, { useState } from 'react';
import { Play, Pause, FileText, Bot, User, Volume2 } from 'lucide-react';

export default function MessageBubble({ message }: { message: DBMessage }) {
  const isUser = message.role === 'user';
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = (path: string) => {
    // 1. Construct secure URL
    const url = `media://${path}`;
    const audio = new Audio(url);
    
    // 2. Play
    audio.play();
    setIsPlaying(true);
    
    // 3. Reset state when done
    audio.onended = () => setIsPlaying(false);
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${
          isUser 
            ? 'bg-blue-600 ring-2 ring-blue-600/20' 
            : 'bg-emerald-600 ring-2 ring-emerald-600/20'
        }`}>
          {isUser ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
        </div>

        {/* Content Box */}
        <div className={`flex flex-col gap-2 p-3.5 rounded-2xl shadow-md text-sm leading-relaxed ${
          isUser 
            ? 'bg-blue-600 text-white rounded-tr-none' 
            : 'bg-gray-800 text-gray-200 rounded-tl-none border border-gray-700'
        }`}>
          
          {/* A. Attachment Display */}
          {message.attachment_path && (
            <div className="mb-1">
               {message.attachment_type === 'image' ? (
                 <div className="relative group cursor-pointer overflow-hidden rounded-lg border border-white/10">
                    <img 
                      src={`media://${message.attachment_path}`} 
                      alt="attachment" 
                      className="max-w-xs object-cover transition-transform group-hover:scale-105" 
                    />
                 </div>
               ) : (
                 <div className="flex items-center gap-3 p-3 bg-black/20 rounded-lg border border-white/5">
                   <div className="p-2 bg-white/10 rounded-md">
                     <FileText size={18} />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-xs font-medium opacity-90">Attached File</span>
                      <span className="text-[10px] opacity-60 font-mono">DOCUMENT</span>
                   </div>
                 </div>
               )}
            </div>
          )}

          {/* B. Text Content */}
          {message.content && (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}

          {/* C. Audio Player Button */}
          {message.audio_path && (
            <div className="mt-1 pt-2 border-t border-white/10">
                <button 
                onClick={() => playAudio(message.audio_path!)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isUser 
                    ? 'bg-white/20 hover:bg-white/30 text-white' 
                    : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400'
                }`}
                >
                {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                <span>{isPlaying ? 'Playing...' : 'Play Voice Note'}</span>
                {isPlaying && <Volume2 size={12} className="animate-pulse ml-1"/>}
                </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}