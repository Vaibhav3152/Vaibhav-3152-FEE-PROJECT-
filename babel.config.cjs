// Babel is ONLY used by Jest (Vite compiles the app with esbuild).
// It turns modern JavaScript + JSX into code that Node can run in tests.
module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }],
  ],
};
