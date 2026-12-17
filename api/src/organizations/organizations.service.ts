import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module';
import { CrudService } from '../common/crud.service';
@Injectable()
export class OrganizationsService extends CrudService {
  constructor(@Inject(PG_POOL) pool: Pool) { super(pool, 'organizations', ['name', 'comment']); }
}
