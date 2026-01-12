import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, TaskDto } from '@org/data';
import { JwtAuthGuard, RbacGuard, CurrentUser } from '@org/auth';
import { AuthUser } from '@org/auth';
import { Permissions, Permission } from '@org/auth'; //, AuditService
import { AuditAction } from '../entities/audit-log/audit-log.entity';
import { AuditService } from '../audit-log/audit-log.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RbacGuard)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly auditService: AuditService,
  ) {}

  /** Helper to convert Task entity to TaskDto */
  private toDto(task: any): TaskDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      category: task.category,
      ownerId: task.owner?.id,
      ownerEmail: task.owner?.email,
      organizationId: task.organization?.id,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }

  @Post()
@Permissions(Permission.TASK_CREATE)
async create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser): Promise<TaskDto>  {
  console.log(`[TASK CREATE] User: ${user.email}, Role: ${user.role}, Payload:`, dto);
  const task = await this.tasksService.create(dto, user.id, user.organizationId);
  await this.auditService.logTaskAction(user, AuditAction.TASK_CREATED, task); // updated
  console.log('[AUDIT LOGGED] Task created:', task);
  return this.toDto(task);
}

@Get()
@Permissions(Permission.TASK_READ)
async findAll(@CurrentUser() user: AuthUser): TaskDto[] {
  console.log(`[TASK READ ALL] User: ${user.email}, Role: ${user.role}`);
  let tasks: TaskDto[];
  if (user.role === 'OWNER' || user.role === 'ADMIN') {
    tasks = await this.tasksService.findAllForOrganization(user.organizationId);
  } else {
    tasks = await this.tasksService.findAllForUser(user.id, user.organizationId);
  }
  await this.auditService.logTaskAction(user, AuditAction.TASK_READ_ALL); // updated
  console.log('[AUDIT LOGGED] Tasks fetched:', tasks.length);
  return tasks.map(this.toDto);
}

@Get(':id')
@Permissions(Permission.TASK_READ)
async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser): TaskDto {
  console.log(`[TASK READ] User: ${user.email}, Role: ${user.role}, Task ID: ${id}`);
  const task = await this.tasksService.findOne(id);

  if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.organizationId === user.organizationId)) {
    await this.auditService.logTaskAction(user, AuditAction.TASK_READ, task); // updated
    console.log('[AUDIT LOGGED] Task accessed:', task.id);
    return this.toDto(task);
  }

  if (user.role === 'VIEWER' && task.ownerId === user.id) {
    await this.auditService.logTaskAction(user, AuditAction.TASK_READ, task); // updated
    console.log('[AUDIT LOGGED] Task accessed:', task.id);
    return this.toDto(task);
  }

  console.log(`[FORBIDDEN] User: ${user.email} tried to access Task ID: ${task.id}`);
  throw new ForbiddenException('You do not have access to this task');
}

@Put(':id')
@Permissions(Permission.TASK_UPDATE)
async update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @CurrentUser() user: AuthUser): TaskDto {
  console.log(`[TASK UPDATE] User: ${user.email}, Role: ${user.role}, Task ID: ${id}, Payload:`, dto);
  const task = await this.tasksService.findOne(id);

  if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.owner?.id === user.id)) {
    const updated = await this.tasksService.update(id, dto);
    await this.auditService.logTaskAction(user, AuditAction.TASK_UPDATED, updated); // updated
    console.log('[AUDIT LOGGED] Task updated:', updated.id);
    return this.toDto(updated);
  }

  console.log(`[FORBIDDEN] User: ${user.email} tried to update Task ID: ${task.id}`);
  throw new ForbiddenException('You do not have permission to update this task');
}

@Delete(':id')
@Permissions(Permission.TASK_DELETE)
async remove(@Param('id') id: string, @CurrentUser() user: AuthUser): void {
  console.log(`[TASK DELETE] User: ${user.email}, Role: ${user.role}, Task ID: ${id}`);
  const task = await this.tasksService.findOne(id);

  if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.owner?.id === user.id)) {
    await this.tasksService.remove(id);
    await this.auditService.logTaskAction(user, AuditAction.TASK_DELETED, task); // updated
    console.log('[AUDIT LOGGED] Task deleted:', task.id);
    return;
  }

  console.log(`[FORBIDDEN] User: ${user.email} tried to delete Task ID: ${task.id}`);
  throw new ForbiddenException('You do not have permission to delete this task');
}
}

  // @Post()
  // @Permissions(Permission.TASK_CREATE)
  // async create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser): Promise<TaskDto>  {
  //   console.log(`[TASK CREATE] User: ${user.email}, Role: ${user.role}, Payload:`, dto);
  //   const task = await this.tasksService.create(dto, user.id, user.organizationId);
  //   await this.auditService.logTaskAction(user, 'CREATE', task);
  //   console.log('[AUDIT LOGGED] Task created:', task);
  //   return this.toDto(task);
  // }

  // @Get()
  // @Permissions(Permission.TASK_READ)
  // async findAll(@CurrentUser() user: AuthUser): TaskDto[] {
  //   console.log(`[TASK READ ALL] User: ${user.email}, Role: ${user.role}`);
  //   let tasks: TaskDto[];
  //   if (user.role === 'OWNER' || user.role === 'ADMIN') {
  //     tasks = await this.tasksService.findAllForOrganization(user.organizationId);
  //   } else {
  //     tasks = await this.tasksService.findAllForUser(user.id, user.organizationId);
  //   }
  //   await this.auditService.logTaskAction(user, 'READ_ALL');
  //   console.log('[AUDIT LOGGED] Tasks fetched:', tasks.length);
  //   return tasks.map(this.toDto);
  // }

  // @Get(':id')
  // @Permissions(Permission.TASK_READ)
  // async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser): TaskDto {
  //   console.log(`[TASK READ] User: ${user.email}, Role: ${user.role}, Task ID: ${id}`);
  //   const task = await this.tasksService.findOne(id);

  //   if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.organizationId === user.organizationId)) {
  //     await this.auditService.logTaskAction(user, 'READ', task);
  //     console.log('[AUDIT LOGGED] Task accessed:', task.id);
  //     return this.toDto(task);
  //   }

  //   if (user.role === 'VIEWER' && task.ownerId === user.id) {
  //     await this.auditService.logTaskAction(user, 'READ', task);
  //     console.log('[AUDIT LOGGED] Task accessed:', task.id);
  //     return this.toDto(task);
  //   }

  //   console.log(`[FORBIDDEN] User: ${user.email} tried to access Task ID: ${task.id}`);
  //   throw new ForbiddenException('You do not have access to this task');
  // }

  // @Put(':id')
  // @Permissions(Permission.TASK_UPDATE)
  // async update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @CurrentUser() user: AuthUser): TaskDto {
  //   console.log(`[TASK UPDATE] User: ${user.email}, Role: ${user.role}, Task ID: ${id}, Payload:`, dto);
  //   const task = await this.tasksService.findOne(id);

  //   if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.owner?.id === user.id)) {
  //     const updated = await this.tasksService.update(id, dto);
  //     await this.auditService.logTaskAction(user, 'UPDATE', updated);
  //     console.log('[AUDIT LOGGED] Task updated:', updated.id);
  //     return this.toDto(updated);
  //   }

  //   console.log(`[FORBIDDEN] User: ${user.email} tried to update Task ID: ${task.id}`);
  //   throw new ForbiddenException('You do not have permission to update this task');
  // }

  // @Delete(':id')
  // @Permissions(Permission.TASK_DELETE)
  // async remove(@Param('id') id: string, @CurrentUser() user: AuthUser): void {
  //   console.log(`[TASK DELETE] User: ${user.email}, Role: ${user.role}, Task ID: ${id}`);
  //   const task = await this.tasksService.findOne(id);

  //   if (user.role === 'OWNER' || (user.role === 'ADMIN' && task.owner?.id === user.id)) {
  //     await this.tasksService.remove(id);
  //     await this.auditService.logTaskAction(user, 'DELETE', task);
  //     console.log('[AUDIT LOGGED] Task deleted:', task.id);
  //     return;
  //   }

  //   console.log(`[FORBIDDEN] User: ${user.email} tried to delete Task ID: ${task.id}`);
  //   throw new ForbiddenException('You do not have permission to delete this task');
  // }