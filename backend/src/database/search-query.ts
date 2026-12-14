import { StringReference } from 'kysely';
import { z } from 'zod';

export const SearchOptionsSchema = z.object({
  search: z.string().trim().default('')
})

export type SearchOptions = z.infer<typeof SearchOptionsSchema>;

export interface SearchQueryOptions<DB, TB extends keyof DB> {
  search?: string;
  columns: readonly StringReference<DB, TB>[];
}