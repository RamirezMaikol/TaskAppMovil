const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Exclude Android build output directories from Metro watcher
config.watchFolders = [];
config.resolver.blockList = [
  /android\/app\/build\/.*/,
];

module.exports = config;
