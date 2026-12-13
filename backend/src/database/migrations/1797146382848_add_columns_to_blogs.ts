import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.alterTable('blogs')
		.addColumn('updated_at', 'timestamp', col => col.defaultTo(sql`now()`))
		.addColumn('topic_id', 'uuid', col => 
			col.references('topics.id').onDelete('set null')
		)
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.alterTable('blogs')
		.dropColumn('updated_at')
		.dropColumn('topic_id')
		.execute();
}
