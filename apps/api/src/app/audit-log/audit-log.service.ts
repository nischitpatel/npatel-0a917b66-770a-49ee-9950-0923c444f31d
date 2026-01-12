// import { Injectable } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// // import { AuditLog, AuditAction } from '@org/data';
// import { AuditLog, AuditAction } from '../entities/audit-log/audit-log.entity';
// import { AuthUser } from '../../../../../libs/auth/src/interfaces/auth-user.interface'; 
// import { Task } from '../entities/tasks/task.entity';

// @Injectable()
// export class AuditService {
//   constructor(
//     @InjectRepository(AuditLog)
//     private readonly auditRepo: Repository<AuditLog>,
//   ) {}

//   /** Log a task-related action */
//   async logTaskAction(user: AuthUser, action: AuditAction, task?: Task) {
//     // create a partial entity with only ids for relations
//     const audit = this.auditRepo.create({
//       action,
//       user: { id: user.id } as any,           // just link by id
//       organization: { id: user.organizationId } as any, 
//       task: task ? { id: task.id } as any : undefined,
//       metadata: task ? { title: task.title, status: task.status, category: task.category } : undefined,
//     });
  
//     await this.auditRepo.save(audit);         // persist in DB
//     console.log(`[AUDIT LOGGED] ${action} by ${user.email} on Task ${task?.id ?? 'N/A'}`);
//   }
  
//   // async logTaskAction(user: AuthUser, action: AuditAction, task?: Task) {
//   //   const log = this.auditRepo.create({
//   //     user,
//   //     userId: user.sub,
//   //     organizationId: user.organizationId,
//   //     organization: { id: user.organizationId } as any,
//   //     task: task ? { id: task.id } as any : null,
//   //     taskId: task?.id,
//   //     action,
//   //     metadata: task ? { title: task.title, status: task.status, category: task.category } : null,
//   //   });

//   //   await this.auditRepo.save(log);

//   //   console.log(`[AUDIT LOGGED] ${action} by ${user.email} on Task ${task?.id ?? 'N/A'}`);
//   // }

//   /** Retrieve all audit logs (ordered newest first) */
//   async getLogs(): Promise<AuditLog[]> {
//     return this.auditRepo.find({
//       relations: ['user', 'task', 'organization'],
//       order: { createdAt: 'DESC' },
//     });
//   }
// }

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from '../entities/audit-log/audit-log.entity';
import { AuthUser } from '../../../../../libs/auth/src/interfaces/auth-user.interface'; 
import { Task } from '../entities/tasks/task.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  /** Log a task-related action */
  async logTaskAction(user: AuthUser, action: AuditAction, task?: Task) {
    const audit = this.auditRepo.create({
      action,
      user: { id: user.id } as any,
      organization: { id: user.organizationId } as any, 
      task: task ? { id: task.id } as any : undefined,
      metadata: task ? { title: task.title, status: task.status, category: task.category } : undefined,
    });
  
    await this.auditRepo.save(audit);
    console.log(`[AUDIT LOGGED] ${action} by ${user.email} on Task ${task?.id ?? 'N/A'}`);
  }

  /** Retrieve all audit logs (ordered newest first) */
  async getLogs(): Promise<AuditLog[]> {
    return this.auditRepo.find({
      relations: ['user', 'task', 'organization'],
      order: { createdAt: 'DESC' },
    });
  }
}