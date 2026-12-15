import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createType('content_types')
		.asEnum(['plain', 'media', 'grid', 'table'])
		.execute();

	await db.schema
		.createTable('contents')
		.addColumn('id', 'uuid', col => col.primaryKey())
		.addColumn('position', 'integer', col => col.notNull())
		.addColumn('type', sql`content_types`, col => col.notNull())
		.addColumn('data', 'jsonb', col => col.notNull().defaultTo(sql`'{}'::jsonb`))
		.addColumn('section_id', 'uuid', col => col.notNull())
		.addForeignKeyConstraint('fk_contents_sectionId', ['section_id'], 'sections', ['id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.dropTable('contents')
		.execute();

	await db.schema
		.dropType('content_types')
		.execute();
}
