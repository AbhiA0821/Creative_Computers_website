import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { devTestMockPlugin } from './dev/devTestMockPlugin';

function hero3DPreloadPlugin(): Plugin {
  return {
    name: 'hero-3d-modulepreload',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      const tags: string[] = [];
      for (const chunk of Object.values(ctx.bundle)) {
        if (
          chunk.type === 'chunk' &&
          (chunk.fileName.includes('three-vendor') || chunk.fileName.includes('HeroScene3D'))
        ) {
          tags.push(`    <link rel="modulepreload" crossorigin href="/${chunk.fileName}" />`);
        }
      }
      if (tags.length === 0) return html;
      return html.replace('</head>', `${tags.join('\n')}\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), hero3DPreloadPlugin(), devTestMockPlugin()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    minify: 'esbuild',
    modulePreload: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) {
            return 'react-vendor';
          }
          if (!id.includes('node_modules')) return undefined;
          if (
            id.includes('/react/') ||
            id.includes('\\react\\') ||
            id.includes('/react-dom/') ||
            id.includes('\\react-dom\\') ||
            id.includes('react-router') ||
            id.includes('scheduler')
          ) {
            return 'react-vendor';
          }
          if (id.includes('framer-motion')) {
            return 'motion-vendor';
          }
          if (id.includes('gsap') || id.includes('lenis')) {
            return 'gsap-vendor';
          }
          if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('zod')) {
            return 'form-vendor';
          }
          if (
            id.includes('/three/') ||
            id.includes('\\three\\') ||
            id.includes('@react-three') ||
            id.includes('three-stdlib') ||
            id.includes('troika-')
          ) {
            return 'three-vendor';
          }
          return undefined;
        },
      },
    },
  },
});

