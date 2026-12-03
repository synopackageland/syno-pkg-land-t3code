#!/usr/bin/env node
// Stable tag -> DSM version. Keep all wrapper-owned changes under synology/.
import {readFileSync, writeFileSync} from 'node:fs';
const [tag, build, mode] = process.argv.slice(2);
const match = /^v?((?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*))$/.exec(tag ?? '');
const file = new URL('./dsm-package.yaml', import.meta.url);
const source = readFileSync(file, 'utf8');
const currentVersion = /^version: (\S+)[ \t]*$/m.exec(source);
const currentBuild = /^build: (\d+)[ \t]*$/m.exec(source);
if (!currentVersion || !currentBuild) throw new Error('Missing packaging version or build.');
if (!match || !/^[1-9][0-9]{0,3}$/.test(build ?? ''))
  throw new Error('Use a stable [v]X.Y.Z tag and a packaging build from 1 to 9999.');
if (match[1] === currentVersion[1] && Number(build) <= Number(currentBuild[1]))
  throw new Error('Increase the packaging build for the same upstream release.');
if (match[1] !== currentVersion[1] && build !== '1')
  throw new Error('Reset the packaging build to 1 for a new upstream release.');
if (mode !== '--validate') writeFileSync(file, source.replace(/^version: .+$/m, `version: ${match[1]}`).replace(/^build: \d+\s*$/m, `build: ${Number(build)}`));
