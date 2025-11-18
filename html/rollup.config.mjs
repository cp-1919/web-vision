// rollup.config.mjs
import nodePolyfills from 'rollup-plugin-node-polyfills'
import { nodeResolve } from '@rollup/plugin-node-resolve'
 
export default {
	input: 'src/index.js',
	output: {
		file: 'bridge.js',
		format: 'cjs',
		sourcemap: true,
	},
	plugins: [
		nodePolyfills(),
		nodeResolve(),
	]
};