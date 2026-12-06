import { sql, type Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema
		.createType('user_role')
		.asEnum(['admin', 'user'])
		.execute();

	await db.schema
		.createTable('users')
		.addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(sql`uuidv7()`))
		.addColumn('username', 'text', col => col.notNull().unique())
		.addColumn('email', 'text', col => col.notNull().unique())
		.addColumn('password', 'text', col => col.notNull())
		.addColumn('created_at', 'timestamp', col => col.notNull().defaultTo(sql`now()`))
		.addColumn('updated_at', 'timestamp', col => col.notNull().defaultTo(sql`now()`))
		.addColumn('role', sql`user_role`, col => col.notNull().defaultTo('user'))
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
	await db.schema.dropTable('users').execute();
	await db.schema.dropType('user_role').execute();
}
