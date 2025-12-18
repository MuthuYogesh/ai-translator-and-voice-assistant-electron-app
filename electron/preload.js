import { contextBridge, ipcRenderer, webUtils } from "electron";

contextBridge.exposeInMainWorld('electronAPI', {
    ai: {
        translate: (payload) => ipcRenderer.invoke('ai-translate', payload),
        chat: (payload) => ipcRenderer.invoke('ai-chat', payload),
    },
    voice: {
        saveRecording: (buffer) => ipcRenderer.invoke('save-recording', buffer),
        transcribe: (payload) => ipcRenderer.invoke('voice-transcribe', payload),
        speak: (text) => ipcRenderer.invoke('voice-speak', text),
    },
    db: {
        getConversations: () => ipcRenderer.invoke('db-get-conversations'),
        
        // 👇 THIS WAS MISSING
        createConversation: (title) => ipcRenderer.invoke('db-new-chat', title),

        getMessages: (id) => ipcRenderer.invoke('db-get-messages', id),
        deleteConversation: (id) => ipcRenderer.invoke('db-delete-chat', id),
        saveMessage: (payload) => ipcRenderer.invoke('db-save-message', payload),
        saveAttachment: (filePath) => ipcRenderer.invoke('save-attachment', filePath)
    },
    system: {
        checkStatus: () => ipcRenderer.invoke('check-ai-status'),
        onReady: (callback) => ipcRenderer.on('ai-status', (event, value) => callback(value))
    },
    utils: {
        getPathForFile: (file) => webUtils.getPathForFile(file)
    }
});