import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
// import { AuditService } from '@org/auth';
// import { AuditService } from '../audit-log/audit-log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from '../entities/tasks/task.entity';
import { AuditLogModule } from '../audit-log/audit-log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task]),
    AuditLogModule
  ],
  controllers: [TasksController],
  providers: [TasksService],  // , AuditService
})
export class TasksModule {}
