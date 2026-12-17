import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import Joi from 'joi';

export type Resource = 'organizations' | 'departments' | 'positions';
const IDENTIFIER = /^[a-z_]+$/;

export class CrudService {
  constructor(protected readonly pool: Pool, private readonly table: Resource, private readonly fields: string[]) {}

  async findAll(includeDeleted = false) {
    const where = includeDeleted ? '' : 'WHERE deleted_at IS NULL';
    const order = this.table === 'departments' ? 'ORDER BY organization_id, parent_id NULLS FIRST, name' : 'ORDER BY name';
    const { rows } = await this.pool.query(`SELECT * FROM ${this.table} ${where} ${order}`);
    return rows;
  }

  async findOne(id: number, includeDeleted = false) {
    if (!Number.isSafeInteger(id) || id < 1) throw new BadRequestException('Некорректный идентификатор');
    const { rows } = await this.pool.query(
      `SELECT * FROM ${this.table} WHERE id = $1 ${includeDeleted ? '' : 'AND deleted_at IS NULL'}`,
      [id],
    );
    if (!rows[0]) throw new NotFoundException('Запись не найдена');
    return rows[0];
  }

  async create(input: Record<string, unknown>) {
    const data = this.validate(this.pick(input), true);
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map((_, i) => `$${i + 1}`);
    try {
      const { rows } = await this.pool.query(
        `INSERT INTO ${this.table} (${keys.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`, values,
      );
      return rows[0];
    } catch (error: any) { this.handleDbError(error); }
  }

  async update(id: number, input: Record<string, unknown>) {
    await this.findOne(id);
    const picked = this.pick(input);
    if (!Object.keys(picked).length) throw new BadRequestException('Не переданы поля для изменения');
    const data = this.validate(picked, false);
    const keys = Object.keys(data);
    const values = Object.values(data);
    const sets = keys.map((key, i) => `${key} = $${i + 1}`);
    try {
      const { rows } = await this.pool.query(
        `UPDATE ${this.table} SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${keys.length + 1} AND deleted_at IS NULL RETURNING *`,
        [...values, id],
      );
      return rows[0];
    } catch (error: any) { this.handleDbError(error); }
  }

  async softDelete(id: number) {
    await this.findOne(id);
    if (this.table === 'organizations') {
      const { rowCount } = await this.pool.query('SELECT id FROM departments WHERE organization_id = $1 AND deleted_at IS NULL LIMIT 1', [id]);
      if (rowCount) throw new ConflictException('Сначала удалите или перенесите активные отделы организации');
    }
    if (this.table === 'departments') {
      const { rowCount } = await this.pool.query('SELECT id FROM departments WHERE parent_id = $1 AND deleted_at IS NULL LIMIT 1', [id]);
      if (rowCount) throw new ConflictException('Сначала удалите или перенесите вложенные отделы');
    }
    const { rows } = await this.pool.query(
      `UPDATE ${this.table} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *`, [id],
    );
    return rows[0];
  }

  private pick(input: Record<string, unknown>) {
    const result: Record<string, unknown> = {};
    for (const key of this.fields) {
      if (input[key] === undefined) continue;
      result[key] = key === 'parent_id' && input[key] === '' ? null : input[key];
    }
    return result;
  }
  private validate(data: Record<string, unknown>, creating: boolean): Record<string, unknown> {
    const schema: Record<string, any> = {
      name: Joi.string().trim().min(1).max(255),
      comment: Joi.string().allow('', null),
      organization_id: Joi.number().integer().positive(),
      parent_id: Joi.number().integer().positive().allow(null),
    };
    if (creating) schema.name = schema.name.required();
    const { error, value } = Joi.object(schema).validate(data, { abortEarly: false, convert: true });
    if (error) throw new BadRequestException(error.details.map((item) => item.message).join('; '));
    return value as Record<string, unknown>;
  }
  private handleDbError(error: any): never {
    if (error?.code === '23505') throw new ConflictException('Запись с таким названием уже существует');
    if (error?.code === '23503') throw new BadRequestException('Указанная связанная запись не существует или удалена');
    throw error;
  }
}
