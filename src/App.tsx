import React, { useEffect, useRef } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ChatProvider, useChat } from './context/ChatContext';
import Sidebar from './components/Sidebar';
import MessageBubble from './components/MessageBubble';
import InputArea from './components/InputArea';
import Loader from './components/Loader';
import { MessageSquare, Globe, ArrowRight } from 'lucide-react';

// --- Header Component (Tool Switcher) ---
const Header = () => {
    const { selectedTool, setSelectedTool, inputLang, setInputLang, outputLang, setOutputLang } = useChat();
    const LANGUAGES = ["Auto", "English", "Spanish", "French", "German", "Hindi", "Tamil", "Japanese"];

    return (
        <header className="h-20 border-b border-gray-800 flex items-center justify-between px-6 bg-gray-900/95 backdrop-blur z-20 shrink-0 select-none">
            {/* Tool Switcher - Larger for Touch */}
            <div className="flex bg-gray-800 p-1.5 rounded-xl border border-gray-700">
                <button
                    onClick={() => setSelectedTool('chat')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all touch-manipulation ${
                        selectedTool === 'chat' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <MessageSquare size={18} /> Chat
                </button>
                <button
                    onClick={() => setSelectedTool('translation')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all touch-manipulation ${
                        selectedTool === 'translation' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <Globe size={18} /> Translate
                </button>
            </div>

            {/* Language Controls - Larger Selects */}
            {selectedTool === 'translation' && (
                <div className="flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <select 
                        value={inputLang} 
                        onChange={(e) => setInputLang(e.target.value)}
                        className="bg-gray-800 text-white text-sm font-medium px-4 py-3 rounded-xl border border-gray-700 outline-none focus:border-emerald-500 active:bg-gray-700"
                    >
                        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <ArrowRight size={18} className="text-gray-500"/>
                    <select 
                        value={outputLang} 
                        onChange={(e) => setOutputLang(e.target.value)}
                        className="bg-gray-800 text-white text-sm font-medium px-4 py-3 rounded-xl border border-gray-700 outline-none focus:border-emerald-500 active:bg-gray-700"
                    >
                        {LANGUAGES.filter(l => l !== 'Auto').map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>
            )}
        </header>
    );
};

// --- Chat View ---
const ChatView = () => {
    const { id } = useParams();
    const { messages, setActiveChatId, isLoading } = useChat();
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (id) setActiveChatId(parseInt(id));
    }, [id, setActiveChatId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-gray-800">
            {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                    <p>Start a new conversation...</p>
                </div>
            ) : (
                messages.map((msg, idx) => (
                    <MessageBubble key={msg.id || idx} message={msg} />
                ))
            )}
            
            {isLoading && (
                <div className="flex items-center gap-2 text-gray-500 text-xs font-medium ml-12 animate-pulse">
                   <span>AI is processing...</span>
                </div>
            )}
            <div ref={bottomRef} className="h-4" />
        </div>
    );
};

const MainLayout = () => {
    const { isAiReady, conversations } = useChat();
    if (!isAiReady) return <Loader />;

    return (
        <div className="flex h-screen bg-black text-gray-100 overflow-hidden font-sans">
            <Sidebar />
            <main className="flex-1 flex flex-col h-full relative min-w-0">
                <Header />
                <Routes>
                    <Route path="/" element={
                        conversations.length > 0 
                        ? <Navigate to={`/chat/${conversations[0].id}`} replace /> 
                        : <div className="flex-1 flex items-center justify-center text-gray-500">Create a new chat</div>
                    }/>
                    <Route path="/chat/:id" element={<ChatView />} />
                </Routes>
                <div className="shrink-0 z-20"><InputArea /></div>
            </main>
        </div>
    );
};

export default function App() {
    return (
        <ChatProvider>
            <MainLayout />
        </ChatProvider>
    );
}