"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  ai: {
    translate: (payload) => electron.ipcRenderer.invoke("ai-translate", payload),
    chat: (payload) => electron.ipcRenderer.invoke("ai-chat", payload)
  },
  voice: {
    transcribe: (payload) => electron.ipcRenderer.invoke("voice-transcribe", payload),
    assistant: (payload) => electron.ipcRenderer.invoke("voice-assistant", payload),
    speak: (text) => electron.ipcRenderer.invoke("voice-speak", text)
  },
  // Log msg for test
  log: (msg) => electron.ipcRenderer.send("log-msg", msg)
});
