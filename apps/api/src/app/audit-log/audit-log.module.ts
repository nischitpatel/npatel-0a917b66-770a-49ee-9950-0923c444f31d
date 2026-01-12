import { Module } from '@nestjs/common';
import { AuditLogController } from './audit-log.controller';
// import { AuditService } from '@org/auth';
import { AuditService } from './audit-log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../entities/audit-log/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogController],
  providers: [AuditService],
  exports: [TypeOrmModule, AuditService],
})
export class AuditLogModule {}
