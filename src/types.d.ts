type AITextRequest = {
    tool: string,
    text?: string, 
    inputLang?: string, 
    outputLang?: string, 
    filePath?: string,
    tone?:string,
}

type VoicePayload = {
    text?: string,
    audioPath: string,
}

interface Window {
    electronAPI: {
        ai: {
            translate: (payload: AITextRequest) => Promise<string>,
            chat: (payload: AITextRequest) => Promise<string>,
        },

        voice: {
            transcribe: (audioPath: VoicePayload) => Promise<string>,
            Assistant: (audioPath: VoicePayload) => Promise<VoicePayload>,
            speak: (text: string) => Promise<string>,
        }

        log: (msg: string) => void,
    };
}