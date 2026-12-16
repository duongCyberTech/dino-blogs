import type { Kysely } from 'kysely'

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	// 1. Prevent duplicate Cloudinary public_id attachment
	await db.schema
		.alterTable('assets')
		.addUniqueConstraint('uq_assets_public_id', ['public_id'])
		.execute();

	// 2. Add missing FK & ordering indexes
	await db.schema
		.createIndex('idx_assets_content_id')
		.on('assets')
		.column('content_id')
		.execute();

	await db.schema
		.createIndex('idx_contents_section_id_position')
		.on('contents')
		.columns(['section_id', 'position'])
		.execute();

	await db.schema
		.createIndex('idx_sections_blog_id_position')
		.on('sections')
		.columns(['blog_id', 'position'])
		.execute();

	// 3. Re-add FKs with ON DELETE CASCADE
	await db.schema
		.alterTable('assets')
		.dropConstraint('fk_assets_content_id')
		.execute();

	await db.schema
		.alterTable('assets')
		.addForeignKeyConstraint(
			'fk_assets_content_id',
			['content_id'],
			'contents',
			['id'],
			(cb) => cb.onDelete('cascade'),
		)
		.execute();

	await db.schema
		.alterTable('contents')
		.dropConstraint('fk_contents_sectionId')
		.execute();

	await db.schema
		.alterTable('contents')
		.addForeignKeyConstraint(
			'fk_contents_sectionId',
			['section_id'],
			'sections',
			['id'],
			(cb) => cb.onDelete('cascade'),
		)
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	// 1. Restore FKs without ON DELETE CASCADE
	await db.schema
		.alterTable('contents')
		.dropConstraint('fk_contents_sectionId')
		.execute();

	await db.schema
		.alterTable('contents')
		.addForeignKeyConstraint(
			'fk_contents_sectionId',
			['section_id'],
			'sections',
			['id'],
		)
		.execute();

	await db.schema
		.alterTable('assets')
		.dropConstraint('fk_assets_content_id')
		.execute();

	await db.schema
		.alterTable('assets')
		.addForeignKeyConstraint(
			'fk_assets_content_id',
			['content_id'],
			'contents',
			['id'],
		)
		.execute();

	// 2. Drop indexes
	await db.schema
		.dropIndex('idx_sections_blog_id_position')
		.execute();

	await db.schema
		.dropIndex('idx_contents_section_id_position')
		.execute();

	await db.schema
		.dropIndex('idx_assets_content_id')
		.execute();

	// 3. Drop unique constraint on assets.public_id
	await db.schema
		.alterTable('assets')
		.dropConstraint('uq_assets_public_id')
		.execute();
}
