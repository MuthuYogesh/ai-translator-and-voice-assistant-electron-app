export {}; 
declare global {
    interface DBConversation { id: number; title: string; }
    interface DBMessage { id?: number; role: 'user' | 'assistant'; content: string; audio_path?: string | null; attachment_path?: string | null; attachment_type?: 'image' | 'file' | null; }
    type ToolType = 'chat' | 'translation';
    type AITextRequest = { tool: string; text?: string; inputLang?: string; outputLang?: string; filePath?: string; tone?: string; }
    type VoicePayload = { text?: string; audioPath: string; }
    type AIResponse = { detected_source_language: string; translated_text: string; }
    interface Window {
        electronAPI: {
            ai: { translate: (payload: AITextRequest) => Promise<AIResponse>; chat: (payload: AITextRequest) => Promise<string | AIResponse>; };
            voice: { saveRecording: (buffer: ArrayBuffer) => Promise<string>; transcribe: (audioPath: VoicePayload) => Promise<string>; Assistant: (audioPath: VoicePayload) => Promise<VoicePayload>; speak: (text: string) => Promise<string>; };
            db: { getConversations: () => Promise<DBConversation[]>; getMessages: (id: number) => Promise<DBMessage[]>; createConversation: (title: string) => Promise<number>; deleteConversation: (id: number) => Promise<void>; saveMessage: (payload: { conversationId: number; role: 'user' | 'assistant'; content: string; audioPath?: string | null; attachmentPath?: string | null; attachmentType?: 'image' | 'file' | null; }) => Promise<void>; saveAttachment: (filePath: string) => Promise<string>; };
            system: { checkStatus: () => Promise<'loading' | 'ready'>; onReady: (callback: (status: string) => void) => void; };
            utils: { getPathForFile: (file: File) => string; };
            log: (msg: string) => void;
        };
    }
}