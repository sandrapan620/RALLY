// Metro is the bundler that serves the app to your phone during development.
// withNativeWind compiles global.css + tailwind.config.js into React Native styles.
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
