import type { PropDefinition } from '@jfdevelops/react-layout-validator';

type PresetEntry = { key: string; props: Record<string, unknown> };

// Render states resolve the same definitions again, so each pair warns once.
const reported = new WeakMap<object, WeakSet<object>>();

/**
 * Warns when an option and a preset declare one prop with different
 * definitions. The preset's definition is the one that validates the value, so
 * the option's rules would otherwise be dropped without notice.
 */
export function warnConflictingOptionDefinitions(
  layoutName: string,
  options: Record<string, PropDefinition>,
  presets: ReadonlyArray<PresetEntry>,
) {
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  for (const { key: composable, props } of presets) {
    for (const [prop, definition] of Object.entries(props)) {
      const option = Object.hasOwn(options, prop) ? options[prop] : undefined;

      if (!option || !definition || option === definition) {
        continue;
      }

      const presetDefinitions = reported.get(option) ?? new WeakSet();

      if (presetDefinitions.has(definition)) {
        continue;
      }

      presetDefinitions.add(definition);
      reported.set(option, presetDefinitions);
      console.warn(
        `[${layoutName}]: Option "${prop}" and composable "${composable}" declare different definitions for one prop. Only the composable's definition validates it. Share one definition, or rename the composable's prop.`,
      );
    }
  }
}
