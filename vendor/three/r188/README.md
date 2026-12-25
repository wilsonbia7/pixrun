Three.js r188 (npm `three@0.188.0`, MIT) as one plain script with a global `THREE`; since r160 the package has modules only.

    npm pack three@0.188.0 && tar xzf three-0.188.0.tgz
    echo "export * from './package/build/three.module.js';" > e.js
    npx esbuild@0.28.2 e.js --bundle --minify --format=iife --global-name=THREE --legal-comments=inline --target=es2020 --outfile=three-r188.min.js
