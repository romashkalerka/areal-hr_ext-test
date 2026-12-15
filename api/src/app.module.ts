import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { OrganizationsController } from './organizations/organizations.controller';
import { DepartmentsController } from './departments/departments.controller';
import { PositionsController } from './positions/positions.controller';
@Module({ imports: [DatabaseModule], controllers: [OrganizationsController, DepartmentsController, PositionsController] }) export class AppModule {}
