const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb', 'gltf');

// Make every file use the same copy of three.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return { type: 'sourceFile', filePath: require.resolve('three') };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;