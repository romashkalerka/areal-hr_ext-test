exports.up = (pgm) => {
  pgm.createTable('organizations', {
    id: 'id', name: { type: 'varchar(255)', notNull: true }, comment: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }, deleted_at: { type: 'timestamptz' },
  });
  pgm.createIndex('organizations', 'name', { unique: true, where: 'deleted_at IS NULL', name: 'organizations_active_name_uq' });
  pgm.createTable('departments', {
    id: 'id', organization_id: { type: 'integer', notNull: true, references: 'organizations(id)', onDelete: 'RESTRICT' },
    parent_id: { type: 'integer', references: 'departments(id)', onDelete: 'RESTRICT' },
    name: { type: 'varchar(255)', notNull: true }, comment: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }, deleted_at: { type: 'timestamptz' },
  });
  pgm.createIndex('departments', ['organization_id', 'name'], { unique: true, where: 'deleted_at IS NULL AND parent_id IS NULL', name: 'departments_root_active_name_uq' });
  pgm.createIndex('departments', ['organization_id', 'parent_id', 'name'], { unique: true, where: 'deleted_at IS NULL AND parent_id IS NOT NULL', name: 'departments_child_active_name_uq' });
  pgm.createIndex('departments', 'parent_id');
  pgm.createTable('positions', {
    id: 'id', name: { type: 'varchar(255)', notNull: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }, deleted_at: { type: 'timestamptz' },
  });
  pgm.createIndex('positions', 'name', { unique: true, where: 'deleted_at IS NULL', name: 'positions_active_name_uq' });
};
exports.down = (pgm) => {
  pgm.dropTable('positions'); pgm.dropTable('departments'); pgm.dropTable('organizations');
};
