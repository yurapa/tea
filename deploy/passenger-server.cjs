'use strict';

// Phusion Passenger loads the cPanel startup file with require(). The Next standalone
// server may be emitted as server.js. The release renames that file to next-server.js
// and installs this CommonJS wrapper as server.js.
//
// Next standalone resolves middleware rewrites against the bind hostname. The default
// HOSTNAME of 0.0.0.0 makes those rewrites absolute localhost URLs, and requests whose
// Host header is teavibe.online then redirect in a loop. Passenger intercepts listen(),
// so binding localhost is enough and keeps the rewrite internal.
//
// Runtime secrets live in .env next to this file (a symlink to the shared server file).
// Load them here as well as letting Next read them: Passenger's cwd is not guaranteed
// to be the application root before the generated server calls process.chdir().

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = __dirname;

process.chdir(root);
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.HOSTNAME = 'localhost';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn('[boot] .env is missing; using the process environment only');
    return;
  }

  const text = fs.readFileSync(filePath, 'utf8');

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith('#')) continue;

    const separator = line.indexOf('=');

    if (separator <= 0) continue;

    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(path.join(root, '.env'));

console.log(`[boot] cwd=${process.cwd()}`);
console.log(`[boot] PORT ${process.env.PORT ? 'set' : 'unset'}`);
console.log(`[boot] .env ${fs.existsSync(path.join(root, '.env')) ? 'present' : 'missing'}`);

const generatedServer = ['next-server.js', 'next-server.mjs']
  .map((name) => path.join(root, name))
  .find((filePath) => fs.existsSync(filePath));

if (!generatedServer) {
  console.error('[boot] generated Next server is missing');
  process.exit(1);
}

import(pathToFileURL(generatedServer).href).catch((error) => {
  console.error(error);
  process.exit(1);
});
