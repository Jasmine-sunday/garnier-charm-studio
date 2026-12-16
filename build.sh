#!/usr/bin/env bash
set -euo pipefail
./node_modules/.bin/esbuild viewer.js --bundle --loader:.png=dataurl --loader:.webp=dataurl --minify --outfile=viewer.bundle.js
{ cat page; printf '\n<script src="./viewer.bundle.js"></script>\n'; } > CharmMotion.html
cp CharmMotion.html index.html
