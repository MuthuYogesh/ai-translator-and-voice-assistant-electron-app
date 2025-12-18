import React from 'react';
import { useChat } from '../context/ChatContext';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, MessageSquare } from 'lucide-react'; 

export default function Sidebar() {
  const { conversations, createNewChat, deleteChat } = useChat();
  const navigate = useNavigate();
  const { id } = useParams(); 
  
  const activeChatId = parseInt(id || '0');

  return (
    <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col h-full shrink-0 transition-all duration-300 select-none">
      
      {/* Header - Bigger Touch Target for "New Chat" */}
      <div className="p-4 border-b border-gray-800">
        <button 
          onClick={createNewChat}
          className="w-full flex items-center justify-center gap-3 px-4 py-4 bg-blue-600 active:bg-blue-700 text-white rounded-xl transition-all shadow-lg font-medium text-base touch-manipulation"
        >
          <Plus size={20} />
          <span>New Chat</span>
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-800">
        {conversations.length === 0 && (
          <div className="text-center text-gray-500 text-sm mt-10">No history yet</div>
        )}

        {conversations.map((chat) => (
          <div 
            key={chat.id}
            onClick={() => navigate(`/chat/${chat.id}`)}
            className={`group relative flex items-center justify-between px-4 py-4 rounded-xl cursor-pointer transition-all border border-transparent ${
              activeChatId === chat.id 
                ? 'bg-gray-800 text-white border-gray-700 shadow-sm' 
                : 'text-gray-400 hover:bg-gray-900 active:scale-[0.98]'
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <MessageSquare size={18} className={activeChatId === chat.id ? 'text-blue-400' : 'text-gray-600'} />
              <span className="truncate text-sm font-medium">
                {chat.title || `Chat ${chat.id}`}
              </span>
            </div>

            {/* TOUCH FIX: Delete button always visible on active chat, or low opacity on inactive. No Hover. */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if(window.confirm("Delete this chat?")) deleteChat(chat.id);
              }}
              className={`p-2 rounded-lg transition-all ${
                activeChatId === chat.id 
                    ? 'text-gray-400 hover:text-red-400 bg-gray-700/50' 
                    : 'text-gray-600 opacity-60'
              }`}
            >
              <Trash2 size={16} />
            </button>
            
            {activeChatId === chat.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-blue-500 rounded-r-full" />
            )}
          </div>
        ))}
      </div>
      
      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 text-gray-400">
          <div className="w-10 h-10 rounded-full bg-linear-to-tr from-purple-500 to-blue-500 shadow-inner" />
          <div className="flex flex-col">
             <span className="text-gray-200 font-medium">Local User</span>
             <span className="text-xs text-green-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Online
             </span>
          </div>
        </div>
      </div>
    </aside>
  );
}