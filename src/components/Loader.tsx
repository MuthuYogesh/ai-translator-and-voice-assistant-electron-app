import React from 'react';
import { Server } from 'lucide-react';
// We import the logo from assets for the React component
import companyLogo from '../assets/logo.png'; 

export default function Loader() {
  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col items-center justify-center text-white font-sans">
      
      {/* 1. Pulse Animation Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] animate-pulse" />
      </div>

      {/* 2. Main Center Content */}
      <div className="relative flex flex-col items-center gap-8 z-10">
        <div className="relative group">
          <div className="w-24 h-24 border-4 border-blue-600/30 border-t-blue-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
             <Server size={36} className="text-blue-400 drop-shadow-lg" />
          </div>
        </div>
        
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold tracking-tight bg-linear-to-br from-white to-gray-400 bg-clip-text text-transparent">
            Initializing AI Engine
          </h2>
          <p className="text-gray-400 text-sm tracking-wide">
            Loading Neural Networks (Whisper & Qwen)...
          </p>
        </div>

        {/* Loading Dots */}
        <div className="flex gap-2.5 mt-2">
          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" />
          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce delay-75" />
          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce delay-150" />
        </div>
      </div>

      {/* 3. FOOTER: Company Logo & Made in India */}
      <div className="absolute bottom-8 flex flex-col items-center gap-3 opacity-90 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
        <div className="flex items-center gap-4 px-6 py-3 bg-gray-900/50 rounded-2xl border border-gray-800 backdrop-blur-sm shadow-xl">
            {/* Company Logo */}
            <img 
              src={companyLogo} 
              alt="Company Logo" 
              className="h-8 w-auto object-contain" 
            />
            
            {/* Vertical Separator */}
            <div className="h-6 w-px bg-gray-700" />
            
            {/* Made in India Badge */}
            <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    Made in India
                </span>
                <span className="text-xl filter drop-shadow-md">🇮🇳</span>
            </div>
        </div>
      </div>

    </div>
  );
}