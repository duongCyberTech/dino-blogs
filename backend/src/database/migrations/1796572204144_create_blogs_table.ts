import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createTable('blogs')
		.addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(sql`uuidv7()`))
		.addColumn('title', 'varchar(255)', (col) => col.notNull())
		.addColumn('content', 'text', (col) => col.notNull())
		.addColumn('author_id', 'uuid', (col) => col.notNull())
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`))
		.addForeignKeyConstraint('fk_blogs_author_id', ['author_id'], 'users', ['id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema.dropTable('blogs').execute();
}
