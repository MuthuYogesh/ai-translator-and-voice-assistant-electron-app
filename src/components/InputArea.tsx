import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Send, Mic, Paperclip, Loader2, X, FileText } from 'lucide-react';

export default function InputArea() {
  const { sendMessage } = useChat();
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [attachment, setAttachment] = useState<{path: string, name: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const path = window.electronAPI.utils.getPathForFile(file);
        setAttachment({ path, name: file.name });
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !attachment) return;
    const text = input;
    const filePath = attachment?.path || null;
    setInput("");
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    await sendMessage(text, null, filePath);
  };

  // --- TOUCH OPTIMIZED RECORDING ---
  const startRecording = async (e?: React.MouseEvent | React.TouchEvent) => {
    e?.preventDefault(); // Prevent ghost clicks/scrolling
    if (isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm; codecs=opus' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        setIsProcessing(true);
        try {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/webm; codecs=opus' });
            const buffer = await blob.arrayBuffer();
            const path = await window.electronAPI.voice.saveRecording(buffer);
            const text = await window.electronAPI.voice.transcribe({ audioPath: path });
            setInput(prev => (prev ? prev + " " + text : text));
        } catch (e) {
            console.error("Transcribe failed:", e);
        } finally {
            setIsProcessing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Mic Error:", e);
    }
  };

  const stopRecording = (e?: React.MouseEvent | React.TouchEvent) => {
    e?.preventDefault();
    if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  return (
    <div className="p-4 bg-gray-950 border-t border-gray-800 flex flex-col gap-3 select-none">
      
      {attachment && (
        <div className="flex items-center gap-3 bg-gray-900 w-fit px-4 py-2 rounded-xl border border-gray-700 shadow-sm animate-in fade-in slide-in-from-bottom-2">
            <FileText size={18} className="text-blue-400"/>
            <span className="text-sm text-gray-300 max-w-[200px] truncate">{attachment.name}</span>
            <button onClick={() => setAttachment(null)} className="p-1 hover:bg-gray-700 rounded-full"><X size={16}/></button>
        </div>
      )}

      <div className="flex items-end gap-3 bg-gray-900/50 p-2 rounded-2xl border border-gray-800 focus-within:border-blue-500/50 transition-all shadow-sm">
        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
        
        {/* TOUCH TARGET: Bigger button (p-4) */}
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-4 text-gray-400 hover:text-white active:bg-gray-800 rounded-xl transition-colors touch-manipulation"
        >
          <Paperclip size={22} />
        </button>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isRecording ? "Listening..." : "Type a message..."}
          className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 text-base p-3 resize-none focus:outline-none max-h-32 min-h-[50px] leading-relaxed"
          rows={1}
        />

        {input.trim() || attachment ? (
          <button onClick={handleSend} className="p-4 bg-blue-600 active:bg-blue-700 text-white rounded-xl shadow-lg transition-transform active:scale-95">
            <Send size={20} />
          </button>
        ) : (
          <button
            // ✨ TOUCH EVENTS
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onMouseLeave={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`p-4 rounded-xl transition-all shadow-lg touch-none select-none ${
                isRecording 
                ? 'bg-red-500 text-white scale-110 shadow-red-900/50' 
                : 'text-gray-400 bg-gray-800 active:bg-gray-700'
            }`}
          >
            {isProcessing ? <Loader2 size={22} className="animate-spin"/> : <Mic size={22} />}
          </button>
        )}
      </div>
    </div>
  );
}