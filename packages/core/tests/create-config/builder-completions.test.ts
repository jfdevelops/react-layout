// @vitest-environment node
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type * as TypeScript from 'typescript-6';
import { expect, it } from 'vitest';

const require = createRequire(import.meta.url);

it.each(['typescript-5-9', 'typescript-6'])(
  'completes host and render-state include contracts with %s',
  (compiler) => {
    const ts: typeof TypeScript = require(compiler);
    const root = resolve(
      fileURLToPath(new URL('../..', import.meta.url)),
    ).replaceAll('\\', '/');
    const file = `${root}/tests/create-config/builder-completions-probe.tsx`;
    const entry =
      process.env.REACT_LAYOUT_TYPE_ENTRY === 'dist'
        ? '../../dist/index.mjs'
        : '../../src';
    const probe = `
      import { createDefinedResourceLayout } from '${entry}';
      import { z } from 'zod';
      const factory = createDefinedResourceLayout({
        resources: ['users', 'teams'], options: { title: z.string(), count: z.number().optional() },
      });
      factory.defineResourceSurface({ resources: ['detail'], host: { /*host*/ } });
      factory.defineResourceSurface({ resources: ['detail'], host: { resources: ['/*hostResource*/'] } });
      const sourceState = factory.createRenderState({
        state: 'Message', props: { custom: { message: z.string() } }, render: ({ message }) => <p>{message}</p>,
      });
      factory.createRenderState({ state: 'Loading', props: { include: { /*include*/ } }, render: () => <p /> });
      factory.createRenderState({ props: { include: { title: '/*behavior*/' } }, render: () => <p /> });
      factory.createRenderState.fromState({ ref: sourceState, props: { include: { /*derived*/ } }, render: () => <p /> });
    `;
    const source = probe.replace(/\/\*\w+\*\//g, '');
    const config = ts.readConfigFile(`${root}/tsconfig.json`, ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
    const isProbe = (name: string) => name.replaceAll('\\', '/') === file;
    const service = ts.createLanguageService({
      getScriptFileNames: () => [file],
      getScriptVersion: () => '1',
      getScriptSnapshot: (name) => {
        const contents = isProbe(name) ? source : ts.sys.readFile(name);

        return contents === undefined
          ? undefined
          : ts.ScriptSnapshot.fromString(contents);
      },
      getCurrentDirectory: () => root,
      getCompilationSettings: () => parsed.options,
      getDefaultLibFileName: ts.getDefaultLibFilePath,
      fileExists: (name) => isProbe(name) || ts.sys.fileExists(name),
      readFile: (name) => (isProbe(name) ? source : ts.sys.readFile(name)),
      readDirectory: ts.sys.readDirectory,
    });

    try {
      const expected = {
        host: ['resources'],
        hostResource: ['users', 'teams'],
        include: ['title', 'count'],
        behavior: ['optional'],
        derived: ['title', 'count', 'message'],
      };

      for (const [marker, required] of Object.entries(expected)) {
        const before = probe
          .slice(0, probe.indexOf(`/*${marker}*/`))
          .replace(/\/\*\w+\*\//g, '');
        const completions = service.getCompletionsAtPosition(
          file,
          before.length,
          {},
        );
        const names = completions?.entries.map(({ name }) => name);
        expect({
          marker,
          names,
        }).toEqual({
          marker,
          names: expect.arrayContaining(required),
        });
      }
    } finally {
      service.dispose();
    }
  },
  30_000,
);
