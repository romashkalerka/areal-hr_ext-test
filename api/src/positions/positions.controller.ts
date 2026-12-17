import { Controller } from '@nestjs/common';
import { CrudController } from '../common/crud.controller';
import { PositionsService } from './positions.service';
@Controller('positions')
export class PositionsController extends CrudController { constructor(service: PositionsService) { super(service); } }
