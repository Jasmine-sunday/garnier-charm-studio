set -e
cp page CharmMotion.html
echo '<script>' >> CharmMotion.html
./node_modules/.bin/esbuild viewer.js --bundle --loader:.png=dataurl --loader:.webp=dataurl --minify >> CharmMotion.html
echo '</script>' >> CharmMotion.html
cp CharmMotion.html index.html
