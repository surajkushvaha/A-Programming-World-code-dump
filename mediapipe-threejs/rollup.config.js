import typescript from 'rollup-plugin-typescript2';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default {
    input: 'src/index.ts',
    output: [
        {
            file: 'dist/bundle.browser.js',
            format: 'umd',
            name: 'instance',
            sourcemap: true,
        },
        {
            file: 'dist/bundle.node.js',
            format: 'es',
            sourcemap: true,
        }
    ],
    plugins: [
        resolve({
            browser: true,
            extensions: ['.js', '.ts', '.json'],
            preferBuiltins: false // for browser build
        }),
        commonjs(),
        typescript({
            useTsconfigDeclarationDir: true,
            tsconfigOverride: {
                compilerOptions: {
                    module: 'ESNext',
                }
            }
        })
    ]
};
