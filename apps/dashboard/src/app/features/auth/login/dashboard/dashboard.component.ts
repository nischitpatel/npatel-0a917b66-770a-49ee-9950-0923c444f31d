import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskListComponent } from '../tasks/task-list/task-list.component';
import { CreateTaskComponent } from '../tasks/create-task/create-task.component';

@Component({
  standalone: true,
  imports: [CommonModule, CreateTaskComponent, TaskListComponent],
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  showCreateTask = false;

  toggleCreateTask() {
    this.showCreateTask = !this.showCreateTask;
  }
}
