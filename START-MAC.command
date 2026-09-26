#!/bin/bash
cd -- "$(dirname -- "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Install Node.js 20 or later from https://nodejs.org, then try again."
  read -r -p "Press Return to close."
  exit 1
fi
node server.mjs
read -r -p "Press Return to close."
