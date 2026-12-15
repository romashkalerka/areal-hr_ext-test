import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import * as Joi from 'joi';

export class CrudController {
  constructor(protected readonly db: Pool, private readonly table: string, private readonly schema: Joi.ObjectSchema, private readonly fields: string[]) {}
  async findAll() { const { rows } = await this.db.query(`SELECT * FROM ${this.table} WHERE deleted_at IS NULL ORDER BY id`); return rows; }
  async findOne(id: string) { const n = this.id(id); const { rows } = await this.db.query(`SELECT * FROM ${this.table} WHERE id=$1 AND deleted_at IS NULL`, [n]); if (!rows[0]) throw new NotFoundException('Запись не найдена'); return rows[0]; }
  async create(body: any) { const { error, value } = this.schema.validate(body, { abortEarly: false, stripUnknown: true }); if (error) throw new BadRequestException(error.details.map(x => x.message)); const keys = this.fields.filter(k => value[k] !== undefined); const vals = keys.map(k => value[k]); try { const { rows } = await this.db.query(`INSERT INTO ${this.table} (${keys.join(',')}) VALUES (${keys.map((_,i)=>`$${i+1}`).join(',')}) RETURNING *`, vals); return rows[0]; } catch (e: any) { if (e.code === '23505') throw new ConflictException('Такая запись уже существует'); if (e.code === '23503') throw new BadRequestException('Указанная связанная запись не существует'); throw e; } }
  async update(id: string, body: any) { const n=this.id(id); const { error, value }=this.schema.validate(body,{abortEarly:false,stripUnknown:true}); if(error) throw new BadRequestException(error.details.map(x=>x.message)); const keys=this.fields.filter(k=>value[k]!==undefined); if(!keys.length) throw new BadRequestException('Нет полей для изменения'); const vals=keys.map(k=>value[k]); const { rows }=await this.db.query(`UPDATE ${this.table} SET ${keys.map((k,i)=>`${k}=$${i+1}`).join(',')}, updated_at=now() WHERE id=$${keys.length+1} AND deleted_at IS NULL RETURNING *`,[...vals,n]); if(!rows[0]) throw new NotFoundException('Запись не найдена'); return rows[0]; }
  async remove(id: string) { const n=this.id(id); const { rows }=await this.db.query(`UPDATE ${this.table} SET deleted_at=now(), updated_at=now() WHERE id=$1 AND deleted_at IS NULL RETURNING id,deleted_at`,[n]); if(!rows[0]) throw new NotFoundException('Запись не найдена'); return { message:'Запись помечена удалённой', ...rows[0] }; }
  private id(id: string) { const n=Number(id); if(!Number.isSafeInteger(n)||n<1) throw new BadRequestException('Некорректный идентификатор'); return n; }
}
