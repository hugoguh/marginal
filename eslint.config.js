import globals from 'globals';

export default [
  { ignores: ['vendor/', 'node_modules/'] },
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none' }],
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
    },
  },
];
