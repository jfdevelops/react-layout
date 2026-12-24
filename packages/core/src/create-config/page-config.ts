import {
  createElement,
  type ComponentType,
  type JSX,
  type JSXElementConstructor,
} from 'react';
import { LayoutConfigurationError } from '../errors';
import type { LazyHandle } from '../lazy/types';
import { lazyResourceLayoutSymbol } from './lazy-resource-layout';
import type { ComponentSlotKey } from './component-keys';

const SLOT_BY_STATE = {
  Loading: 'pendingComponent',
  Error: 'errorComponent',
  NotFound: 'notFoundComponent',
} as const satisfies Record<string, ComponentSlotKey>;

const BRANCH_BY_STATE = {
  Detail: 'detail',
  New: 'new',
} as const;

type SlotByState = typeof SLOT_BY_STATE;
type BranchByState = typeof BRANCH_BY_STATE;
type SlotStateName = keyof SlotByState;
type BranchStateName = keyof BranchByState;

/** States that have a place in a resource config. */
export type PageConfigStateName =
  | SlotStateName
  | BranchStateName
  | `${BranchStateName}${SlotStateName}`;

/** The states of a page that have a place in a resource config. */
export type PageConfigStates<Page> = Extract<keyof Page, PageConfigStateName>;

type SlotsFor<States extends string, Prefix extends string> = {
  [
    State in SlotStateName as `${Prefix}${State}` extends States
      ? SlotByState[State]
      : never
  ]: JSX.Element;
};

/** The resource config entry built from a page and the selected states. */
export type PageConfig<States extends string> = {
  component: JSX.Element;
} & SlotsFor<States, ''> & {
    [
      Branch in BranchStateName as Branch extends States
        ? BranchByState[Branch]
        : never
    ]: { component: JSX.Element } & SlotsFor<States, Branch>;
  };

/** Lazy pages are typed as `ComponentType`, so classes are read too. */
type NeedsProps<Component> =
  Component extends JSXElementConstructor<infer Props>
    ? {} extends Props
      ? false
      : true
    : false;

/** Config slots hold elements, so their components must render without props. */
type StatesNeedingProps<Page, States extends string> = {
  [State in States]: State extends keyof Page
    ? NeedsProps<Page[State]> extends true
      ? State
      : never
    : never;
}[States];

/** A page can have a state named `Root`; only a namespace keeps its page there. */
type DefaultComponent<Page> =
  Page extends JSXElementConstructor<any>
    ? Page
    : Page extends { Root: infer Root }
      ? Root
      : never;

type CheckedPage<Page, States extends string> =
  NeedsProps<DefaultComponent<Page>> extends true
    ? 'This page needs props, so it cannot be used in a resource config without them'
    : [StatesNeedingProps<Page, States>] extends [never]
      ? unknown
      : `The ${StatesNeedingProps<Page, States>} state needs props. Leave it out with the states option and add its slot yourself`;

/** Slots are exact only when every state in the list is known by name. */
type CheckedStates<States extends readonly string[]> =
  number extends States['length']
    ? 'List the states inline or as const'
    : unknown;

type PageConfigOptions<States extends readonly string[]> = {
  /**
   * The states to use, listed inline or `as const` so that the entry's type has
   * exactly their slots. Defaults to every state of the page that has a slot. A
   * lazy page needs this, because its states are unknown until it loads.
   */
  states: States & CheckedStates<States>;
};

/** Builds a resource config entry from a page and its states. */
export type CreateResourceConfigFromPage = <
  const Page extends ComponentType<any> | { Root: ComponentType<any> },
  const States extends readonly PageConfigStates<Page>[] =
    readonly PageConfigStates<Page>[],
>(
  page: Page & CheckedPage<Page, States[number]>,
  ...options: Page extends LazyHandle
    ? [options: PageConfigOptions<States>]
    : [options?: PageConfigOptions<States>]
) => PageConfig<States[number]>;

type PresetPageConfigOptions<
  Preset extends readonly string[],
  States extends readonly string[],
> = {
  /**
   * The states to use for this page. A list replaces the preset states. A
   * function receives them and returns the list to use, such as
   * `(current) => [...current, 'Detail']`.
   */
  states: (States | ((current: Preset) => States)) & CheckedStates<States>;
};

/** `never` stands for a call that does not pass its own states. */
type SelectedStates<
  Preset extends readonly string[],
  States extends readonly string[],
> = [States] extends [never] ? Preset[number] : States[number];

type PageWithStates<Page, States extends string> = [
  Exclude<States, keyof Page>,
] extends [never]
  ? CheckedPage<Page, States>
  : `The page has no ${Exclude<States, keyof Page>} state. Choose its states with the states option`;

/** Builds a resource config entry from a page and a preset list of states. */
export type CreateResourceConfigFromPreset<
  Preset extends readonly PageConfigStateName[],
> = <
  const Page extends ComponentType<any> | { Root: ComponentType<any> },
  const States extends readonly PageConfigStates<Page>[] = never,
>(
  page: Page & PageWithStates<Page, SelectedStates<Preset, States>>,
  options?: PresetPageConfigOptions<Preset, States>,
) => PageConfig<SelectedStates<Preset, States>>;

/** Presets the states that several pages share. */
export type CreateResourceConfigForStates = <
  const Preset extends readonly PageConfigStateName[],
>(
  states: Preset & CheckedStates<Preset>,
) => CreateResourceConfigFromPreset<Preset>;

function createResourceConfigFromPageImpl(
  page: ComponentType | { Root: ComponentType },
  options?: { states: readonly string[] },
) {
  const members = page as unknown as Record<string, ComponentType | undefined>;
  const isLazy = lazyResourceLayoutSymbol in page;

  if (isLazy && !options) {
    throw new LayoutConfigurationError(
      'The states of a lazy page are unknown until it loads. Pass them to createResourceConfig.fromPage with the states option.',
    );
  }

  const selected = options ? new Set(options.states) : undefined;
  const used = new Set<string>();

  function readState(state: string) {
    if (selected ? !selected.has(state) : !Object.hasOwn(page, state)) {
      return undefined;
    }

    const component =
      isLazy || Object.hasOwn(page, state) ? members[state] : undefined;

    if (!component) {
      throw new LayoutConfigurationError(`The page has no "${state}" state.`);
    }

    used.add(state);

    return createElement(component);
  }

  function readSlots(prefix: string) {
    return Object.fromEntries(
      Object.entries(SLOT_BY_STATE).flatMap(([state, slot]) => {
        const element = readState(`${prefix}${state}`);

        return element ? [[slot, element]] : [];
      }),
    );
  }

  const root =
    typeof page === 'function' ? page : (page as { Root: ComponentType }).Root;
  const config: Record<string, unknown> = {
    component: createElement(root),
    ...readSlots(''),
  };

  for (const [state, branch] of Object.entries(BRANCH_BY_STATE)) {
    const component = readState(state);

    // A branch needs its page, so its other states have no slot without it.
    if (component) {
      config[branch] = {
        component,
        ...readSlots(state),
      };
    }
  }

  for (const state of selected ?? []) {
    if (!used.has(state)) {
      throw new LayoutConfigurationError(
        `The "${state}" state has no slot in a resource config. The states of a branch need the branch's own state, such as "Detail" for "DetailLoading".`,
      );
    }
  }

  return config;
}

export const createResourceConfigFromPage =
  createResourceConfigFromPageImpl as unknown as CreateResourceConfigFromPage;

function createResourceConfigForStatesImpl(preset: readonly string[]) {
  return (
    page: ComponentType | { Root: ComponentType },
    options?: {
      states:
        | readonly string[]
        | ((current: readonly string[]) => readonly string[]);
    },
  ) => {
    const states = options?.states ?? preset;

    return createResourceConfigFromPageImpl(page, {
      states: typeof states === 'function' ? states(preset) : states,
    });
  };
}

export const createResourceConfigForStates =
  createResourceConfigForStatesImpl as unknown as CreateResourceConfigForStates;
