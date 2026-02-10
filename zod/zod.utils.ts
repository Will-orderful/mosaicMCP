/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';

// ============================================================================
// Enum Metadata Helper
// ============================================================================

/**
 * Metadata for individual enum values.
 */
export interface EnumValueMeta {
  description: string;
  orderful_x12_codes?: string[];
  orderful_note?: string;
}

/**
 * Schema-level metadata for enums.
 */
export interface EnumSchemaMeta {
  description?: string;
  orderful_x12_path?: string[];
  orderful_tags?: string[];
  orderful_note?: string;
}

/**
 * Creates a Zod enum with structured metadata for each value.
 * Enables per-value descriptions and X12 code mappings.
 *
 * @example
 * export const PurposeSchema = metaEnum({
 *   original: { description: 'Original transaction', orderful_x12_codes: ['00'] },
 *   change: { description: 'Change to existing transaction', orderful_x12_codes: ['04'] },
 * }, {
 *   description: 'Intended purpose of the transaction',
 *   orderful_x12_path: ['BEG'],
 * });
 */
export function metaEnum<T extends Record<string, EnumValueMeta>>(
  values: T,
  schemaMeta?: EnumSchemaMeta,
) {
  const keys = Object.keys(values) as [
    keyof T & string,
    ...(keyof T & string)[],
  ];
  return z.enum(keys).meta({
    ...schemaMeta,
    orderful_enum_meta: values,
  });
}
