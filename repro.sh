#!/usr/bin/env bash
set -euo pipefail

bun install
bun run build:tokens
bun run build:wasm
bunx shadow-cljs release app
bun run build-storybook
