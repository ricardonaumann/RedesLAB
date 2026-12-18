import tailwind from "@tailwindcss/vite";
export default {
  plugins: [tailwind()],
  esbuild: { jsx: "automatic" },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            /\/node_modules\/(react|react-dom|scheduler|motion|framer-motion|motion-dom|motion-utils)\//.test(
              id,
            )
          )
            return "interface";
        },
      },
    },
  },
};
