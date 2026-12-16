import { Inject } from '@nestjs/common';
import { type DbExecutor, KYSELY } from '../database.const';
import { PaginatedResult, PaginationOptions } from '../types/paginator';
import { SelectQueryBuilder, sql, SqlBool } from 'kysely';
import { SearchQueryOptions } from '../types/search-query';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export abstract class BaseRepository {
  constructor(
    @Inject(KYSELY) protected readonly db: DbExecutor
  ) { }

  protected executor(trx?: DbExecutor): DbExecutor {
    return trx ?? this.db;
  }

  protected searchQuery<DB, TB extends keyof DB, O>(
    qb: SelectQueryBuilder<DB, TB, O>,
    options?: SearchQueryOptions<DB, TB>,
  ): SelectQueryBuilder<DB, TB, O> {
    if (!options) return qb;

    const term = options.search?.trim();

    if (!term || options.columns.length === 0) {
      return qb;
    }

    const escaped = term.replace(/[%_\\]/g, '\\$&');
    const pattern = `%${escaped}%`;

    return qb.where((eb) =>
      eb.or(
        options.columns.map(
          (col) => sql<SqlBool>`${sql.ref(col)} ilike ${pattern}`,
        ),
      ),
    );
  }

  protected async paginate<DB, TB extends keyof DB, O>(
    qb: SelectQueryBuilder<DB, TB, O>,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<O>> {
    const page: number = options.page ?? DEFAULT_PAGE;
    const limit: number = options.limit ?? DEFAULT_LIMIT;
    const offset: number = limit * (page - 1);

    const [data, total] = await Promise.all([
      qb.limit(limit).offset(offset).execute(),
      this.countQuery(qb)
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        limit,
        page,
        total,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }
  }

  private async countQuery<DB, TB extends keyof DB>(
    qb: SelectQueryBuilder<DB, TB, unknown>,
  ): Promise<number> {
    const result = await qb
      .clearOffset()
      .clearLimit()
      .clearOrderBy()
      .clearSelect()
      .select(sql<number>`count(*)::int`.as('total'))
      .$castTo<{ total: number }>()
      .executeTakeFirst();

    return result?.total ?? 0;
  }
}