export default {
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:3001" },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          topologie: ["cytoscape"],
          courbes: ["chart.js"],
          interface: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
};
