import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskListComponent } from '../tasks/task-list/task-list.component';
import { CreateTaskComponent } from '../tasks/create-task/create-task.component';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, CreateTaskComponent, TaskListComponent],
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  showCreateTask = false;

  constructor(public auth: AuthService) {}

  toggleCreateTask() {
    this.showCreateTask = !this.showCreateTask;
  }

  get userName(): string {
    return this.auth.userEmail?.split('@')[0] ?? 'user';
  }
}
