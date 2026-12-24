export type {
  BaseComponent,
  Show,
  ShowCallable,
  UnionToIntersection,
} from '@jfdevelops/react-layout-internals';
/** Keys present in any member of a union. */
export type KeysOfUnion<Value> = Value extends unknown ? keyof Value : never;

/** Values for a key across a union, with an explicit fallback for absent keys. */
export type ValueOfKeyInUnion<
  Value,
  Key,
  Missing = never,
> = Value extends unknown
  ? Key extends keyof Value
    ? Value[Key]
    : Missing
  : never;

export type MergeIntersection<T> = {
  [Key in keyof T]: T[Key];
};
export type IsUnion<T, U = T> = T extends unknown
  ? [U] extends [T]
    ? false
    : true
  : never;
export type Updater<T> = T | ((prev: T) => T);
export type OptionalRecord<K extends string, V = unknown> = {
  [key in K]?: V;
};

/**
 * Creates an object with no prototype, so keys such as `constructor` are only
 * present when they are set. Copies the entries of `source` when it is given.
 */
export function nullObject<Value>(
  source?: Readonly<Record<string, Value>>,
): Record<string, Value> {
  return Object.assign(Object.create(null), source);
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]) {
  if (keys.length === 0) {
    return {} as Pick<T, K>;
  }

  return keys.reduce(
    (acc, key) => {
      if (key in obj) {
        acc[key] = obj[key];
      }

      return acc;
    },
    {} as Pick<T, K>,
  );
}

export function functionalUpdate<T>(value: T, updater: Updater<T>) {
  if (typeof updater === 'function') {
    return (updater as (prev: T) => T)(value);
  }

  return updater;
}
