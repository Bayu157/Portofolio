import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

function bootstrapNoImportant() {
  return {
    postcssPlugin: 'bootstrap-no-important',
    Once(root) {
      root.walkAtRules('layer', (rule) => {
        if (rule.params.trim() === 'bootstrap') {
          rule.walkDecls((decl) => {
            decl.important = false;
          });
        }
      });
    },
  };
}
bootstrapNoImportant.postcss = true;

// https://vite.dev/config/
export default defineConfig({
  assetsInclude: ['**/*.jfif'],
  plugins: [
    {
      name: 'bootstrap-no-important-src',
      enforce: 'pre',
      transform(code, id) {
        const path = id.replace(/\\/g, '/');
        if (!path.includes('/bootstrap/') || !path.includes('.css')) return null;
        return { code: code.replace(/\s*!important/g, ''), map: null };
      },
    },
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  css: {
    postcss: {
      plugins: [bootstrapNoImportant],
    },
  },
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
