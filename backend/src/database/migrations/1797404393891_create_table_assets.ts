import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createType('media_type')
		.asEnum(['image', 'video'])
		.execute();

	await db.schema
		.createTable('assets')
		.addColumn('id', 'uuid', (col) => col.primaryKey())
		.addColumn('public_id', 'varchar', (col) => col.notNull())
		.addColumn('type', sql`media_type`, (col) => col.notNull())
		.addColumn('url', 'text', col => col.notNull())
		.addColumn('format', 'varchar', (col) => col.notNull())
		.addColumn('height', 'integer', (col) => col.notNull())
		.addColumn('width', 'integer', (col) => col.notNull())
		.addColumn('bytes', 'bigint', (col) => col.notNull())
		.addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`NOW()`))
		.addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`NOW()`))
		.addColumn('content_id', 'uuid', col => col.notNull())
		.addForeignKeyConstraint('fk_assets_content_id', ['content_id'], 'contents', ['id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.dropTable('assets')
		.execute();
	await db.schema
		.dropType('media_type')
		.execute();
}
