import path from "path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron/simple'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }), 
    tailwindcss(),
    electron({
      main: {
        entry: 'electron/main.js',
        vite: {
          build: {
            rollupOptions: {
              // 👇 THIS IS THE FIX. 
              // We must tell Vite: "Do NOT bundle these files!"
              external: ['better-sqlite3', 'sqlite3', 'serialport'], 
            },
          },
        },
      },
      preload: {
        input: 'electron/preload.js',
      }
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    },
  },
})
