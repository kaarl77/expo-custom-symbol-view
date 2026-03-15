import { type ConfigPlugin } from 'expo/config-plugins';
type PluginConfig = {
    /** Array of paths to SVG files or glob patterns (relative to project root) */
    symbols: string[];
};
declare const _default: ConfigPlugin<void | PluginConfig>;
export default _default;
