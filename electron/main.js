import { app, BrowserWindow, ipcMain } from "electron";
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log(__dirname)


// API Endpoint: Translate
ipcMain.handle('ai-translate', async (event, payload) => {
    console.log("From React: ", payload.tool, payload.text);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const translated = payload.text.toUpperCase() + "By Electron"

    return translated
})

// API Endpoint: chat
ipcMain.handle('ai-chat', async (event, payload) => {
    console.log("From React: ", payload.text);

    return payload.text
})

// API Endpoint: Transcribe to Text
ipcMain.handle('voice-transcribe', async (event, text) => {
    console.log("From React: ", text);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const translated = text.toUpperCase() + "By Electron"

    return translated
})

// API Endpoint: Voice Assistant
ipcMain.handle('voice-assistant', async (event, text) => {
    console.log("From React: ", text);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const translated = text.toUpperCase() + "By Electron"

    return translated
})

// API Endpoint: Speak Text to Voice
ipcMain.handle('voice-speak', async (event, text) => {
    console.log("From React: ", text);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const translated = text.toUpperCase() + "By Electron"

    return translated
})

// CREATE WINDOW Function
const createWindow = () => {

    const mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    if (process.env.VITE_DEV_SERVER_URL) {
        console.log("🔌 Connecting to Vite Dev Server...");
        mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
        // If not in Dev Mode, load the file (Production Mode)
        console.log("📦 Loading local build file...");
        // usually '../dist/index.html' because main.js is in 'dist-electron'
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
    createWindow()
}).catch(e => console.error(e))