import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://eazrdaily.eazr.in',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: false,
        ws: true,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            proxyReq.setHeader('Origin', 'https://eazrdaily.eazr.in');
            proxyReq.setHeader('Referer', 'https://eazrdaily.eazr.in/');
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Response Headers:', proxyRes.headers);
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
        timeout: 10000,
        retry: {
          retries: 3,
          factor: 2,
          minTimeout: 1000,
          maxTimeout: 5000,
          randomize: true,
        }
      }
    },
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,HEAD,PUT,PATCH,POST,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
    }
  }
})
