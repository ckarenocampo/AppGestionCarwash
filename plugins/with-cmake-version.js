// Fuerza la versión de CMake usada para compilar el código nativo en Android.
// CMake 3.22.1 (el predeterminado) trae un ninja que no soporta rutas de más de
// 260 caracteres en Windows; 3.31+ trae ninja 1.12, que sí las soporta cuando
// Windows tiene LongPathsEnabled = 1.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// with-cmake-version';

module.exports = function withCmakeVersion(config, { version = '3.31.6' } = {}) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.contents.includes(MARKER)) return cfg;
    cfg.modResults.contents = cfg.modResults.contents.replace(
      /android\s*\{/,
      (match) =>
        `${match}\n    ${MARKER}\n    externalNativeBuild {\n        cmake {\n            version "${version}"\n        }\n    }\n`
    );
    return cfg;
  });
};
