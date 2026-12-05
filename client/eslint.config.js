export default [{
  files: ['src/**/*.{js,jsx}', 'test/**/*.{js,jsx}'],
  languageOptions: {
    globals: {
      document: 'readonly',
      window: 'readonly',
    },
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
  rules: {
    "no-undef": "error",
  },
}];
