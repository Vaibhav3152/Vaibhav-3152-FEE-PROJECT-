module.exports = {
  testEnvironment: "jest-environment-jsdom",

  setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.js"],

  testMatch: ["<rootDir>/src/__tests__/**/*.test.{js,jsx}"],

  moduleNameMapper: {
    "\\.(css)$": "<rootDir>/src/__mocks__/styleMock.js",
    "\\.(png|jpe?g|gif|svg|webp|ico|woff2?)$": "<rootDir>/src/__mocks__/fileMock.js",
    "^(\\.{1,2}/)+config/env\\.js$": "<rootDir>/src/__mocks__/env.js",
  },

  clearMocks: true,

  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx", // just mounts the app into index.html
    "!src/__tests__/**",
    "!src/__mocks__/**",
    "!src/test/**",
  ],
  coverageReporters: ["text-summary", "text"],
  coverageThreshold: {
    "./src/utils/": { statements: 90, branches: 80, functions: 90, lines: 90 },
    "./src/store/": { statements: 90, branches: 75, functions: 90, lines: 90 },
    "./src/hooks/": { statements: 85, branches: 75, functions: 85, lines: 85 },
    global: { statements: 80, branches: 70, functions: 75, lines: 80 },
  },
};
