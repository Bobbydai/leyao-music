import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 使用相对路径，兼容本地开发、preview 与 GitHub Pages 子路径部署
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
