import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';

let db = null;

export const initDB = () => {
    // Safety check: Don't re-init if already running
    if (db) return;

    try {
        const userDataPath = app.getPath('userData');
        const dbPath = path.join(userDataPath, 'chat_history.db');
        const dbDir = path.dirname(dbPath);

        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
        }

        console.log(`💾 Database Path: ${dbPath}`);
        db = new Database(dbPath);
        
        // WAL mode is better for concurrency and prevents some freezes
        db.pragma('journal_mode = WAL');

        db.exec(`
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id INTEGER,
                role TEXT,
                content TEXT,
                audio_path TEXT,
                attachment_path TEXT,
                attachment_type TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(conversation_id) REFERENCES conversations(id)
            );
        `);
    } catch (e) {
        console.error("❌ Database Init Failed:", e);
    }
};

export const createConversation = (title) => {
    if (!db) return null;
    try {
        const stmt = db.prepare('INSERT INTO conversations (title) VALUES (?)');
        const info = stmt.run(title);
        return info.lastInsertRowid;
    } catch (e) { console.error(e); return null; }
};

export const getConversations = () => {
    if (!db) return [];
    try {
        return db.prepare('SELECT * FROM conversations ORDER BY created_at DESC').all();
    } catch (e) { console.error(e); return []; }
};

export const addMessage = (conversationId, role, content, audioPath = null, attachmentPath = null, attachmentType = null) => {
    if (!db) return;
    try {
        const stmt = db.prepare(`
            INSERT INTO messages (conversation_id, role, content, audio_path, attachment_path, attachment_type) 
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        stmt.run(conversationId, role, content, audioPath, attachmentPath, attachmentType);
    } catch (e) { console.error(e); }
};

export const getMessages = (conversationId) => {
    if (!db) return [];
    try {
        return db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC').all(conversationId);
    } catch (e) { console.error(e); return []; }
};

export const deleteConversation = (id) => {
    if (!db) return;
    try {
        const deleteMsgs = db.prepare('DELETE FROM messages WHERE conversation_id = ?');
        const deleteChat = db.prepare('DELETE FROM conversations WHERE id = ?');
        const transaction = db.transaction(() => {
            deleteMsgs.run(id);
            deleteChat.run(id);
        });
        transaction();
    } catch (e) { console.error(e); }
};