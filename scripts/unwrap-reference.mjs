import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { listVersions, loadConfig } from '@jfdevelops/docs';

import { unwrapMarkdownParagraphs } from './markdown-paragraphs.mjs';

// `jfdevelops-docs generate` keeps TypeDoc's source wrapping; this puts each generated paragraph on one line.
const root = process.cwd();
const config = loadConfig(root);
const outputs = listVersions(root, config)
  .frameworks.flatMap((framework) => framework.versions)
  .map((version) => version.generatedReference)
  .filter((output) => output !== null);

async function unwrapDirectory(directory) {
  let count = 0;

  for (const entry of await readdir(directory, {
    withFileTypes: true,
  })) {
    const location = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      count += await unwrapDirectory(location);
    } else if (entry.name.endsWith('.md')) {
      const source = await readFile(location, 'utf8');
      const unwrapped = unwrapMarkdownParagraphs(source);

      if (unwrapped !== source) {
        await writeFile(location, unwrapped);
        count += 1;
      }
    }
  }

  return count;
}

for (const output of outputs) {
  const directory = path.resolve(root, output);
  const count = await unwrapDirectory(directory);

  console.log(
    `Unwrapped paragraphs: ${path.relative(root, directory)} (${count} files)`,
  );
}
