import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld('electronAPI', {
    ai: {
        translate: (payload) => ipcRenderer.invoke('ai-translate', payload),
        chat: (payload) => ipcRenderer.invoke('ai-chat', payload),
    },

    voice: {
        transcribe: (payload) => ipcRenderer.invoke('voice-transcribe', payload),
        assistant: (payload) => ipcRenderer.invoke('voice-assistant', payload),
        speak: (text) => ipcRenderer.invoke('voice-speak', text),
    },

    // Log msg for test
    log: (msg) => ipcRenderer.send('log-msg', msg)
})