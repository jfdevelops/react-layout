import {
  createResourceSchemaAdapter,
  type ResourceSchemaTypes,
} from '@jfdevelops/react-layout-adapters';
import { z } from 'zod';

// Describe the schema types your library produces for a set of literals.
interface NativeResourceSchemas extends ResourceSchemaTypes {
  readonly union: z.ZodEnum<Record<this['value'], this['value']>>;
  readonly array: z.ZodArray<this['union']>;
}

// Supply the two constructors; selection and nesting are handled for you.
export const createResourceSchema =
  createResourceSchemaAdapter<NativeResourceSchemas>({
    union: (values) => z.enum(values),
    array: (schema) => z.array(schema),
  });
