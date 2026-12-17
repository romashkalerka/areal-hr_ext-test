import { Body, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CrudService } from './crud.service';

export class CrudController {
  constructor(protected readonly service: CrudService) {}
  @Get() findAll(@Query('includeDeleted') includeDeleted?: string) { return this.service.findAll(includeDeleted === 'true'); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Post() create(@Body() body: Record<string, unknown>) { return this.service.create(body); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) { return this.service.update(id, body); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.softDelete(id); }
}
