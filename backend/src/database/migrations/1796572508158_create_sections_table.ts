import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createTable('sections')
		.addColumn('id', 'uuid', col => col.primaryKey().defaultTo(sql`uuidv7()`))
		.addColumn('position', 'integer', col => col.notNull())
		.addColumn('title', 'text', col => col.notNull())
		.addColumn('content', 'text', col => col.notNull())
		.addColumn('created_at', 'timestamp', col => col.notNull().defaultTo(sql`now()`))
		.addColumn('updated_at', 'timestamp', col => col.notNull().defaultTo(sql`now()`))
		.addColumn('layouts', 'jsonb', col => col.notNull().defaultTo(sql`'{}'::jsonb`))
		.addColumn('blog_id', 'uuid', col => col.notNull())
		.addForeignKeyConstraint('fk_sections_blog_id', ['blog_id'], 'blogs', ['id'])
		.execute();

	await db.schema
		.createTable('section_trees')
		.addColumn('section_id', 'uuid', col => col.notNull())
		.addColumn('subsection_id', 'uuid', col => col.notNull())
		.addColumn('depth', 'integer', col => col.notNull())
		.addPrimaryKeyConstraint('pk_section_trees', ['section_id', 'subsection_id'])
		.addForeignKeyConstraint('fk_section_trees_section_id', ['section_id'], 'sections', ['id'])
		.addForeignKeyConstraint('fk_section_trees_subsection_id', ['subsection_id'], 'sections', ['id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema.dropTable('sections').execute();
	await db.schema.dropTable('section_trees').execute();
}
