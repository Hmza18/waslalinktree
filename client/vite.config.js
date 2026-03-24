import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiTarget = 'http://127.0.0.1:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
        /** If the API is down, don’t fall through to the SPA (avoids bogus HTML “JSON”). */
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  success: false,
                  message:
                    'API is not running on port 3001. From the project root run: npm run dev',
                })
              );
            }
          });
        },
      },
    },
  },
  /** Same proxy as dev so `vite preview` can reach the API when the server is on :3001 */
  preview: {
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  success: false,
                  message:
                    'API is not running on port 3001. From the project root run: npm run dev',
                })
              );
            }
          });
        },
      },
    },
  },
})
