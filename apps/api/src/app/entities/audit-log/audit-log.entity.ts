import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Task } from '../tasks/task.entity';
import { Organization } from '../organizations/organization.entity';

export enum AuditAction {
  TASK_CREATED = 'TASK_CREATED',
  TASK_UPDATED = 'TASK_UPDATED',
  TASK_DELETED = 'TASK_DELETED',
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_STATUS_CHANGED = 'TASK_STATUS_CHANGED',
  TASK_READ = 'TASK_READ',
  TASK_READ_ALL = 'TASK_READ_ALL',
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  @Index()
  action: AuditAction;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;

  /** Actor */
  @ManyToOne(() => User, (user) => user.auditLogs, { nullable: false })
  user: User;

  @Column()
  userId: string;

  /** Task being acted on */
  @ManyToOne(() => Task, (task) => task.auditLogs, { nullable: true })
  task?: Task;

  @Column({ nullable: true })
  taskId?: string;

  /** Organization scope */
  @ManyToOne(() => Organization, (org) => org.auditLogs, { nullable: false })
  organization: Organization;

  @Column()
  organizationId: string;

  @CreateDateColumn()
  @Index()
  createdAt: Date;
}
