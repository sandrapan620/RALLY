// Babel turns our TypeScript/JSX into code the phone can run.
// `jsxImportSource: 'nativewind'` + `nativewind/babel` let components accept `className`.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
