import { app, BrowserWindow, ipcMain, protocol, net } from "electron";
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { spawn } from "child_process";
import fs from 'fs';

// 👇 Import the separate database logic
import { 
    initDB, 
    createConversation, 
    getConversations, 
    addMessage, 
    getMessages, 
    deleteConversation 
} from "./database.js";

// --- ESM PATH FIXES (Prevents __filename errors) ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Constants
const isDev = !app.isPackaged;
const APP_ROOT = app.getAppPath(); 
const USER_DATA = app.getPath('userData');

// Paths
const CACHE_FOLDER = path.join(USER_DATA, 'cache');
const STORAGE_ROOT = path.join(USER_DATA, 'storage');
const AUDIO_STORAGE = path.join(STORAGE_ROOT, 'audio');
const FILE_STORAGE = path.join(STORAGE_ROOT, 'attachments');

// Global State
let pythonProcess = null;
let mainWindow = null;
let isAiReady = false; 

// --- 1. PROTOCOL ---
protocol.registerSchemesAsPrivileged([
  { scheme: 'media', privileges: { secure: true, standard: true, supportFetchAPI: true, bypassCSP: true, stream: true } }
]);

// --- 2. HELPER FUNCTIONS ---
const cleanCache = () => {
    if (fs.existsSync(CACHE_FOLDER)) {
        // Only delete files older than 1 hour to prevent race conditions during startup
        // Or just clear it:
        try { fs.rmSync(CACHE_FOLDER, { recursive: true, force: true }); } catch(e) {}
    }
    try { fs.mkdirSync(CACHE_FOLDER, { recursive: true }); } catch(e) {}
};

const moveToStorage = (sourcePath, type) => {
    if (!sourcePath || !fs.existsSync(sourcePath)) return null;
    const destFolder = type === 'audio' ? AUDIO_STORAGE : FILE_STORAGE;
    if (!fs.existsSync(destFolder)) fs.mkdirSync(destFolder, { recursive: true });

    const ext = path.extname(sourcePath);
    const filename = `${type}_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`;
    const destPath = path.join(destFolder, filename);

    try {
        if (sourcePath.startsWith(CACHE_FOLDER)) fs.renameSync(sourcePath, destPath);
        else fs.copyFileSync(sourcePath, destPath);
        return destPath;
    } catch (e) { return sourcePath; }
};

// --- 3. PYTHON LAUNCHER (Prevent Freeze) ---
const startPythonSubprocess = () => {
    // ⚠️ CRITICAL: Don't spawn if already running
    if (pythonProcess) return;

    let executable;
    let args = [];
    let env = { ...process.env };

    if (isDev) {
        console.log("🐍 Starting Python (DEV Mode)...");
        executable = path.join(APP_ROOT, 'python-backend/venv/bin/python3');
        const script = path.join(APP_ROOT, 'python-backend/engine.py');
        args = [script];
        
        // CUDA Setup
        const venvLib = path.join(APP_ROOT, `python-backend/venv/lib/python3.12/site-packages`);
        const nvidiaLibs = [
            path.join(venvLib, 'nvidia/cudnn/lib'),
            path.join(venvLib, 'nvidia/cublas/lib')
        ].join(':');
        env.LD_LIBRARY_PATH = `${nvidiaLibs}:${process.env.LD_LIBRARY_PATH || ''}`;
    } else {
        console.log("🚀 Starting Python (PROD Mode)...");
        executable = path.join(process.resourcesPath, 'api_server', 'api_server');
    }

    console.log(`📂 Executing: ${executable}`);

    // Spawn with 'pipe' to control IO, prevents buffer overflow freezes
    pythonProcess = spawn(executable, args, { 
        env,
        stdio: ['pipe', 'pipe', 'pipe'] 
    });

    pythonProcess.stdout.on('data', (data) => {
        const message = data.toString().trim();
        // Log sparingly to avoid freezing the console
        if (message.includes("ENGINE_READY")) {
            console.log("✅ AI Engine Ready");
            isAiReady = true;
            if (mainWindow) mainWindow.webContents.send('ai-status', 'ready');
        } else if (message.startsWith('Error')) {
            console.error(`[Python]: ${message}`);
        }
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error("❌ Python Stderr:", data.toString().substring(0, 200)); // Limit log length
    });

    pythonProcess.on('close', (code) => {
        console.log(`Python process exited with code ${code}`);
        pythonProcess = null;
    });
};

const sendToPython = (payload) => {
    return new Promise((resolve, reject) => {
        if (!pythonProcess) return reject(new Error("AI Engine offline"));
        
        const responseHandler = (data) => {
            const lines = data.toString().trim().split('\n');
            for (const line of lines) {
                if (!line.trim()) continue;
                try {
                    const json = JSON.parse(line);
                    pythonProcess.stdout.removeListener('data', responseHandler);
                    resolve(json);
                    return;
                } catch (e) {}
            }
        };
        pythonProcess.stdout.on('data', responseHandler);
        
        try {
            pythonProcess.stdin.write(JSON.stringify(payload) + "\n");
        } catch (e) {
            reject(new Error("Failed to write to Python"));
        }
    });
};

// --- 4. IPC HANDLERS ---
ipcMain.handle('check-ai-status', () => isAiReady ? 'ready' : 'loading');
ipcMain.handle('ai-translate', (_, p) => sendToPython({ tool: 'translation', ...p }));
ipcMain.handle('ai-chat', (_, p) => sendToPython({ tool: 'chat', ...p }));
ipcMain.handle('voice-speak', (_, t) => sendToPython({ tool: 'voice-speak', text: t }));
ipcMain.handle('voice-transcribe', (_, p) => sendToPython({ tool: 'voice-transcribe', ...p }));

ipcMain.handle('save-recording', (_, buffer) => {
    const filename = `temp_${Date.now()}.webm`;
    const filePath = path.join(CACHE_FOLDER, filename);
    fs.writeFileSync(filePath, Buffer.from(buffer));
    return filePath;
});

// DB IPC
ipcMain.handle('db-get-conversations', getConversations);
ipcMain.handle('db-new-chat', (_, title) => createConversation(title));
ipcMain.handle('db-get-messages', (_, id) => getMessages(id));
ipcMain.handle('db-save-message', (_, payload) => {
    let { conversationId, role, content, audioPath, attachmentPath, attachmentType } = payload;
    if (audioPath) audioPath = moveToStorage(audioPath, 'audio');
    if (attachmentPath) attachmentPath = moveToStorage(attachmentPath, 'file');
    addMessage(conversationId, role, content, audioPath, attachmentPath, attachmentType);
    return { success: true, audioPath, attachmentPath };
});
ipcMain.handle('db-delete-chat', (_, id) => {
    const messages = getMessages(id);
    messages.forEach(msg => {
        if (msg.audio_path && fs.existsSync(msg.audio_path)) try { fs.unlinkSync(msg.audio_path) } catch {}
        if (msg.attachment_path && fs.existsSync(msg.attachment_path)) try { fs.unlinkSync(msg.attachment_path) } catch {}
    });
    deleteConversation(id);
    return { success: true };
});

// --- 5. LIFECYCLE ---
const createWindow = () => {
    // ⚠️ SAFE PATH for Preload
    const preloadPath = path.join(__dirname, 'preload.mjs');

    mainWindow = new BrowserWindow({
        width: 1000,
        height: 800,
        show: true,
        icon: path.join(APP_ROOT, 'public/icon.png'),
        webPreferences: {
            preload: preloadPath,
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    if (process.env.VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
        mainWindow.loadFile(path.join(APP_ROOT, 'dist/index.html'));
    }
}

app.commandLine.appendSwitch('remote-debugging-port', '8315');

app.whenReady().then(() => {
    cleanCache(); 
    initDB(); 
    
    protocol.handle('media', (req) => {
        const filePath = req.url.replace('media://', '');
        // Safe check for windows vs linux paths
        const decoded = decodeURIComponent(filePath);
        return net.fetch(pathToFileURL(decoded).href);
    });

    startPythonSubprocess();
    createWindow();
});

// ⚠️ FORCE KILL PYTHON ON EXIT to prevent Freeze
app.on('will-quit', () => {
    cleanCache();
    if (pythonProcess) {
        console.log("Killing Python Process...");
        pythonProcess.kill('SIGINT'); 
        pythonProcess = null;
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});