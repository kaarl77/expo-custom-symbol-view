"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_plugins_1 = require("expo/config-plugins");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pkg = require('../../package.json');
function generateContentsJson(svgFilename) {
    return JSON.stringify({
        info: { author: 'xcode', version: 1 },
        symbols: [{ filename: svgFilename, idiom: 'universal' }],
    }, null, 2);
}
function resolveSymbolPaths(projectRoot, symbols) {
    const resolved = [];
    for (const symbolPath of symbols) {
        if (symbolPath.includes('*') || symbolPath.includes('?') || symbolPath.includes('{')) {
            // Glob pattern — use fs-based resolution to avoid extra dependency
            const dir = path_1.default.resolve(projectRoot, path_1.default.dirname(symbolPath));
            if (!fs_1.default.existsSync(dir)) {
                console.warn(`[expo-custom-symbol-view] Directory not found: ${dir}`);
                continue;
            }
            const pattern = path_1.default.basename(symbolPath);
            const entries = fs_1.default.readdirSync(dir);
            for (const entry of entries) {
                if (entry.endsWith('.svg') && matchSimpleGlob(entry, pattern)) {
                    resolved.push(path_1.default.join(dir, entry));
                }
            }
        }
        else {
            const abs = path_1.default.resolve(projectRoot, symbolPath);
            if (!fs_1.default.existsSync(abs)) {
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
function matchSimpleGlob(filename, pattern) {
    const regex = new RegExp('^' + pattern.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    return regex.test(filename);
}
const withCustomSymbols = (config, props) => {
    if (!props?.symbols || props.symbols.length === 0) {
        console.warn('[expo-custom-symbol-view] No symbols configured. Skipping.');
        return config;
    }
    return (0, config_plugins_1.withDangerousMod)(config, [
        'ios',
        (cfg) => {
            const projectRoot = cfg.modRequest.projectRoot;
            const xcassetsDir = path_1.default.join(config_plugins_1.IOSConfig.Paths.getSourceRoot(projectRoot), 'Images.xcassets');
            const svgPaths = resolveSymbolPaths(projectRoot, props.symbols);
            for (const svgPath of svgPaths) {
                const svgFilename = path_1.default.basename(svgPath);
                const symbolName = path_1.default.basename(svgFilename, '.svg');
                const symbolsetDir = path_1.default.join(xcassetsDir, `${symbolName}.symbolset`);
                fs_1.default.mkdirSync(symbolsetDir, { recursive: true });
                fs_1.default.copyFileSync(svgPath, path_1.default.join(symbolsetDir, svgFilename));
                fs_1.default.writeFileSync(path_1.default.join(symbolsetDir, 'Contents.json'), generateContentsJson(svgFilename));
            }
            return cfg;
        },
    ]);
};
exports.default = (0, config_plugins_1.createRunOncePlugin)(withCustomSymbols, pkg.name, pkg.version);
