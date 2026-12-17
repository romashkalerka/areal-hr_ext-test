import { Controller } from '@nestjs/common';
import { CrudController } from '../common/crud.controller';
import { OrganizationsService } from './organizations.service';
@Controller('organizations')
export class OrganizationsController extends CrudController { constructor(service: OrganizationsService) { super(service); } }
