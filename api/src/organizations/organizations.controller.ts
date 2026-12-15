import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { Pool } from 'pg'; import * as Joi from 'joi'; import { PG } from '../database/database.module'; import { CrudController } from '../common/crud.controller';
@Controller('organizations') export class OrganizationsController extends CrudController {
 constructor(@Inject(PG) db:Pool){ super(db,'organizations',Joi.object({name:Joi.string().trim().min(1).max(255),comment:Joi.string().allow('',null).max(10000)}).min(1),['name','comment']); }
 @Get() all(){return this.findAll()} @Get(':id') one(@Param('id') id:string){return this.findOne(id)} @Post() add(@Body() b:any){return this.create(b)} @Patch(':id') edit(@Param('id') id:string,@Body() b:any){return this.update(id,b)} @Delete(':id') del(@Param('id') id:string){return this.remove(id)}
}
