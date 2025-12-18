import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

// Global types are in types.d.ts

interface ChatContextType {
  conversations: DBConversation[];
  messages: DBMessage[];
  activeChatId: number;
  isAiReady: boolean;
  isLoading: boolean;
  selectedTool: ToolType;
  inputLang: string;
  outputLang: string;
  
  setSelectedTool: (tool: ToolType) => void;
  setInputLang: (lang: string) => void;
  setOutputLang: (lang: string) => void;
  setActiveChatId: (id: number) => void;
  createNewChat: () => Promise<void>;
  deleteChat: (id: number) => Promise<void>;
  sendMessage: (text: string, audioPath?: string | null, attachmentPath?: string | null) => Promise<void>;
  refreshChats: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  // State
  const [conversations, setConversations] = useState<DBConversation[]>([]);
  const [messages, setMessages] = useState<DBMessage[]>([]);
  const [activeChatId, setActiveChatId] = useState<number>(0);
  const [isAiReady, setIsAiReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Tool State
  const [selectedTool, setSelectedTool] = useState<ToolType>('chat');
  const [inputLang, setInputLang] = useState('Auto');
  const [outputLang, setOutputLang] = useState('English');

  // 1. SYSTEM CHECK
  useEffect(() => {
    const checkSystem = async () => {
      const status = await window.electronAPI.system.checkStatus();
      if (status === 'ready') setIsAiReady(true);
      window.electronAPI.system.onReady((val) => {
        if (val === 'ready') setIsAiReady(true);
      });
    };
    checkSystem();
    refreshChats(); 
  }, []);

  // 2. LOAD MESSAGES WHEN ID CHANGES
  useEffect(() => {
    if (activeChatId > 0) {
        loadMessages(activeChatId);
    }
  }, [activeChatId]);

  // 3. CORE LOGIC: Refresh Chats & Ensure ID exists
  const refreshChats = async () => {
    try {
      const data = await window.electronAPI.db.getConversations();
      setConversations(data);
      
      // If NO chats exist, create one immediately (Force ID 1)
      if (data.length === 0) {
        console.log("⚠️ No chats found. Creating Chat #1...");
        const newId = await window.electronAPI.db.createConversation("New Chat");
        setActiveChatId(newId);
        navigate(`/chat/${newId}`);
      } 
      // If chats exist but we haven't selected one, select the first
      else if (activeChatId === 0) {
        const firstId = data[0].id;
        setActiveChatId(firstId);
        navigate(`/chat/${firstId}`);
      }
    } catch (e) {
      console.error("Failed to load chats:", e);
    }
  };

  const loadMessages = async (id: number) => {
    const data = await window.electronAPI.db.getMessages(id);
    setMessages(data);
  };

  const createNewChat = async () => {
    const newId = await window.electronAPI.db.createConversation("New Chat");
    await refreshChats(); // This will pull the new list
    setActiveChatId(newId);
    navigate(`/chat/${newId}`);
  };

  const deleteChat = async (id: number) => {
    await window.electronAPI.db.deleteConversation(id);
    await refreshChats(); // This handles falling back to another chat
  };

  // 4. SIMPLE SEND MESSAGE (No complex ID checks anymore)
  const sendMessage = async (text: string, audioPath: string | null = null, attachmentPath: string | null = null) => {
    console.log("Check 1: ")
    // Safety: If somehow ID is 0, grab the first available or create one
    let targetId = activeChatId;
    if (targetId === 0) {
        targetId = await window.electronAPI.db.createConversation("New Chat");
        setActiveChatId(targetId);
        navigate(`/chat/${targetId}`);
    }

    // A. Optimistic Update
    const tempUserMsg: DBMessage = { role: 'user', content: text, audio_path: audioPath, attachment_path: attachmentPath, id: Date.now() };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      // B. Save User Msg
      await window.electronAPI.db.saveMessage({
        conversationId: targetId,
        role: 'user',
        content: text,
        audioPath,
        attachmentPath
      });

      // C. Get AI Response
      let aiContent = "";
      if (selectedTool === 'translation') {
          const res = await window.electronAPI.ai.translate({ tool: 'translation', text, inputLang, outputLang, filePath: attachmentPath || undefined });
          aiContent = res.translated_text || "Error";
      } else {
          const res = await window.electronAPI.ai.chat({ tool: 'chat', text });
          aiContent = typeof res === 'string' ? res : (res as any).translated_text || (res as any).response || "Error";
      }

      // D. Update UI & Save AI Msg
      setMessages(prev => [...prev, { role: 'assistant', content: aiContent, id: Date.now() + 1 }]);
      
      await window.electronAPI.db.saveMessage({
        conversationId: targetId,
        role: 'assistant',
        content: aiContent
      });

    } catch (error) {
      console.error("Message failed:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Failed to process." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatContext.Provider value={{
      conversations, messages, activeChatId, isAiReady, isLoading,
      selectedTool, setSelectedTool, inputLang, setInputLang, outputLang, setOutputLang,
      setActiveChatId, createNewChat, deleteChat, sendMessage, refreshChats
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) throw new Error("useChat error");
    return context;
};