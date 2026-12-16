import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module';
import { CrudService } from '../common/crud.service';

@Injectable()
export class DepartmentsService extends CrudService {
  constructor(@Inject(PG_POOL) private readonly db: Pool) { super(db, 'departments', ['organization_id', 'parent_id', 'name', 'comment']); }

  override async create(input: Record<string, unknown>) {
    await this.checkRelations(input);
    return super.create(input);
  }
  override async update(id: number, input: Record<string, unknown>) {
    const current = await this.findOne(id);
    await this.checkRelations({ organization_id: current.organization_id, parent_id: current.parent_id, ...input }, id);
    return super.update(id, input);
  }
  private async checkRelations(input: Record<string, unknown>, selfId?: number) {
    const organizationId = Number(input.organization_id);
    if (!Number.isSafeInteger(organizationId) || organizationId < 1) throw new BadRequestException('Выберите организацию');
    const org = await this.db.query('SELECT id FROM organizations WHERE id = $1 AND deleted_at IS NULL', [organizationId]);
    if (!org.rowCount) throw new BadRequestException('Организация не найдена или удалена');
    if (selfId) {
      const current = await this.db.query('SELECT organization_id FROM departments WHERE id = $1 AND deleted_at IS NULL', [selfId]);
      if (current.rowCount && Number(current.rows[0].organization_id) !== organizationId) {
        const children = await this.db.query('SELECT id FROM departments WHERE parent_id = $1 AND deleted_at IS NULL LIMIT 1', [selfId]);
        if (children.rowCount) throw new BadRequestException('Нельзя перенести отдел в другую организацию, пока у него есть активные вложенные отделы');
      }
    }
    if (input.parent_id === null || input.parent_id === undefined || input.parent_id === '') return;
    const parentId = Number(input.parent_id);
    if (!Number.isSafeInteger(parentId) || parentId < 1) throw new BadRequestException('Некорректный идентификатор родительского отдела');
    if (parentId === selfId) throw new BadRequestException('Отдел не может быть родителем самому себе');
    const parent = await this.db.query('SELECT id, organization_id FROM departments WHERE id = $1 AND deleted_at IS NULL', [parentId]);
    if (!parent.rowCount) throw new BadRequestException('Родительский отдел не найден или удалён');
    if (Number(parent.rows[0].organization_id) !== organizationId) throw new BadRequestException('Родительский отдел должен принадлежать той же организации');
    if (selfId) {
      const descendants = await this.db.query(`WITH RECURSIVE tree AS (
        SELECT id FROM departments WHERE parent_id = $1 AND deleted_at IS NULL
        UNION SELECT d.id FROM departments d JOIN tree t ON d.parent_id = t.id WHERE d.deleted_at IS NULL
      ) SELECT id FROM tree WHERE id = $2`, [selfId, parentId]);
      if (descendants.rowCount) throw new BadRequestException('Нельзя переместить отдел внутрь собственного подразделения');
    }
  }
}
