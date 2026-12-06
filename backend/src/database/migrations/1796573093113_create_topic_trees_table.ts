import type { Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createTable('topic_trees')
		.addColumn('topic_id', 'uuid', col => col.notNull())
		.addColumn('subtopic_id', 'uuid', col => col.notNull())
		.addColumn('depth', 'integer', col => col.notNull())
		.addPrimaryKeyConstraint('pk_topic_trees', ['topic_id', 'subtopic_id'])
		.addForeignKeyConstraint('fk_topic_trees_topic_id', ['topic_id'], 'topics', ['id'])
		.addForeignKeyConstraint('fk_topic_trees_subtopic_id', ['subtopic_id'], 'topics', ['id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema.dropTable('topic_trees').execute();
}
