import { Controller } from '@nestjs/common';
import { CrudController } from '../common/crud.controller';
import { DepartmentsService } from './departments.service';
@Controller('departments')
export class DepartmentsController extends CrudController { constructor(service: DepartmentsService) { super(service); } }
