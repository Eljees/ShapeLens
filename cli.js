#!/usr/bin/env node
const compare = require('./engine')
const fs = require('node:fs')
const args = process.argv.slice(2)
try {
  if (args.length !== 2) throw Error('Usage: node cli.js baseline.json candidate.json')
  const changes = compare(...args.map(file => JSON.parse(fs.readFileSync(file,'utf8'))))
  console.log(JSON.stringify(changes, null, 2))
  if (changes.some(c => c.risk === 'Breaking')) process.exitCode = 1
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON input' : error.message)
  process.exitCode = 2
}
