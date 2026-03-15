import {
  withDangerousMod,
  IOSConfig,
  type ConfigPlugin,
  createRunOncePlugin,
} from 'expo/config-plugins';
import fs from 'fs';
import path from 'path';

const pkg = require('../../package.json');

type PluginConfig = {
  /** Array of paths to SVG files or glob patterns (relative to project root) */
  symbols: string[];
};

function generateContentsJson(svgFilename: string): string {
  return JSON.stringify(
    {
      info: { author: 'xcode', version: 1 },
      symbols: [{ filename: svgFilename, idiom: 'universal' }],
    },
    null,
    2
  );
}

function resolveSymbolPaths(projectRoot: string, symbols: string[]): string[] {
  const resolved: string[] = [];

  for (const symbolPath of symbols) {
    if (symbolPath.includes('*') || symbolPath.includes('?') || symbolPath.includes('{')) {
      // Glob pattern — use fs-based resolution to avoid extra dependency
      const dir = path.resolve(projectRoot, path.dirname(symbolPath));
      if (!fs.existsSync(dir)) {
        console.warn(`[expo-custom-symbol-view] Directory not found: ${dir}`);
        continue;
      }
      const pattern = path.basename(symbolPath);
      const entries = fs.readdirSync(dir);
      for (const entry of entries) {
        if (entry.endsWith('.svg') && matchSimpleGlob(entry, pattern)) {
          resolved.push(path.join(dir, entry));
        }
      }
    } else {
      const abs = path.resolve(projectRoot, symbolPath);
      if (!fs.existsSync(abs)) {
        console.warn(`[expo-custom-symbol-view] SVG not found: ${symbolPath}`);
        continue;
      }
      if (!abs.endsWith('.svg')) {
        console.warn(`[expo-custom-symbol-view] Not an SVG file: ${symbolPath}`);
        continue;
      }
      resolved.push(abs);
    }
  }

  return [...new Set(resolved)];
}

/** Matches simple glob patterns like *.svg or Coffee*.svg */
function matchSimpleGlob(filename: string, pattern: string): boolean {
  const regex = new RegExp(
    '^' + pattern.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
  );
  return regex.test(filename);
}

const withCustomSymbols: ConfigPlugin<PluginConfig | void> = (config, props) => {
  if (!props?.symbols || props.symbols.length === 0) {
    console.warn('[expo-custom-symbol-view] No symbols configured. Skipping.');
    return config;
  }

  return withDangerousMod(config, [
    'ios',
    (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const xcassetsDir = path.join(
        IOSConfig.Paths.getSourceRoot(projectRoot),
        'Images.xcassets'
      );

      const svgPaths = resolveSymbolPaths(projectRoot, props.symbols);

      for (const svgPath of svgPaths) {
        const svgFilename = path.basename(svgPath);
        const symbolName = path.basename(svgFilename, '.svg');
        const symbolsetDir = path.join(xcassetsDir, `${symbolName}.symbolset`);

        fs.mkdirSync(symbolsetDir, { recursive: true });
        fs.copyFileSync(svgPath, path.join(symbolsetDir, svgFilename));
        fs.writeFileSync(
          path.join(symbolsetDir, 'Contents.json'),
          generateContentsJson(svgFilename)
        );
      }

      return cfg;
    },
  ]);
};

export default createRunOncePlugin(withCustomSymbols, pkg.name, pkg.version);
