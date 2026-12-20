export default {
  '*.{ts,html,js,mjs,cjs,mts}': ['eslint --fix', 'prettier --write'],
  '*.{json,md,css,yml,yaml}': ['prettier --write'],
};
