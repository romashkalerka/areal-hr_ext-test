exports.up = (pgm) => {
  pgm.sql(`
  CREATE TABLE organizations (id BIGSERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, comment TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE departments (id BIGSERIAL PRIMARY KEY, organization_id BIGINT NOT NULL REFERENCES organizations(id), parent_id BIGINT REFERENCES departments(id), name VARCHAR(255) NOT NULL, comment TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE positions (id BIGSERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE roles (id BIGSERIAL PRIMARY KEY, name VARCHAR(50) NOT NULL UNIQUE, description TEXT);
  INSERT INTO roles(name,description) VALUES ('admin','Администратор'),('hr_manager','Менеджер по персоналу');
  CREATE TABLE users (id BIGSERIAL PRIMARY KEY, role_id BIGINT NOT NULL REFERENCES roles(id), last_name VARCHAR(100) NOT NULL, first_name VARCHAR(100) NOT NULL, middle_name VARCHAR(100), login VARCHAR(100) NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE employees (id BIGSERIAL PRIMARY KEY, last_name VARCHAR(100) NOT NULL, first_name VARCHAR(100) NOT NULL, middle_name VARCHAR(100), birth_date DATE NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE employee_passports (id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL UNIQUE REFERENCES employees(id), series VARCHAR(4) NOT NULL, number VARCHAR(6) NOT NULL, issued_at DATE NOT NULL, department_code VARCHAR(7) NOT NULL, issued_by TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE employee_addresses (id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL UNIQUE REFERENCES employees(id), region VARCHAR(255), locality VARCHAR(255), street VARCHAR(255), house VARCHAR(30), building VARCHAR(30), apartment VARCHAR(30), created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE files (id BIGSERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, storage_path TEXT NOT NULL, mime_type VARCHAR(150), uploaded_by BIGINT REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE employee_files (id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL REFERENCES employees(id), file_id BIGINT NOT NULL REFERENCES files(id), file_kind VARCHAR(30) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ, UNIQUE(employee_id,file_id));
  CREATE TABLE personnel_operations (id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL REFERENCES employees(id), type VARCHAR(20) NOT NULL CHECK(type IN ('hire','salary','department','dismissal')), department_id BIGINT REFERENCES departments(id), position_id BIGINT REFERENCES positions(id), salary NUMERIC(12,2), effective_at TIMESTAMPTZ NOT NULL, created_by BIGINT NOT NULL REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now(), deleted_at TIMESTAMPTZ);
  CREATE TABLE change_history (id BIGSERIAL PRIMARY KEY, user_id BIGINT REFERENCES users(id), entity_type VARCHAR(50) NOT NULL, entity_id BIGINT NOT NULL, changed_fields JSONB NOT NULL, changed_at TIMESTAMPTZ NOT NULL DEFAULT now());
  CREATE INDEX departments_organization_idx ON departments(organization_id) WHERE deleted_at IS NULL;
  CREATE INDEX departments_parent_idx ON departments(parent_id) WHERE deleted_at IS NULL;
  CREATE INDEX employees_name_idx ON employees(last_name,first_name);
  `);
};
exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS change_history, personnel_operations, employee_files, files, employee_addresses, employee_passports, employees, users, roles, positions, departments, organizations CASCADE;`);
};
