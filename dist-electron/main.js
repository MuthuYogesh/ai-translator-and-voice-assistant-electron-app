import { ipcMain, app, BrowserWindow } from "electron";
import path from "path";
import { fileURLToPath } from "url";
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
console.log(__dirname$1);
ipcMain.handle("ai-translate", async (event, payload) => {
  console.log("From React: ", payload.tool, payload.text);
  await new Promise((resolve) => setTimeout(resolve, 2e3));
  const translated = payload.text.toUpperCase() + "By Electron";
  return translated;
});
ipcMain.handle("ai-chat", async (event, payload) => {
  console.log("From React: ", text);
  await new Promise((resolve) => setTimeout(resolve, 2e3));
  const translated = text.toUpperCase() + "By Electron";
  return translated;
});
ipcMain.handle("voice-transcribe", async (event, text2) => {
  console.log("From React: ", text2);
  await new Promise((resolve) => setTimeout(resolve, 2e3));
  const translated = text2.toUpperCase() + "By Electron";
  return translated;
});
ipcMain.handle("voice-assistant", async (event, text2) => {
  console.log("From React: ", text2);
  await new Promise((resolve) => setTimeout(resolve, 2e3));
  const translated = text2.toUpperCase() + "By Electron";
  return translated;
});
ipcMain.handle("voice-speak", async (event, text2) => {
  console.log("From React: ", text2);
  await new Promise((resolve) => setTimeout(resolve, 2e3));
  const translated = text2.toUpperCase() + "By Electron";
  return translated;
});
const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    console.log("🔌 Connecting to Vite Dev Server...");
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    console.log("📦 Loading local build file...");
    mainWindow.loadFile(path.join(__dirname$1, "../dist/index.html"));
  }
  mainWindow.webContents.openDevTools();
};
app.whenReady().then(() => {
  createWindow();
}).catch((e) => console.error(e));
