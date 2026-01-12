import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../task.service';
import { TaskStatus } from '../../../../../../../../../libs/data/enums/task-status.enum';
import { TaskCategory } from '../../../../../../../../../libs/data/enums/task-category.enum';

@Component({
  standalone: true,
  selector: 'app-create-task',
  templateUrl: './create-task.component.html',
  styleUrls: ['./create-task.component.css'],
  imports: [CommonModule, FormsModule],
})
export class CreateTaskComponent {
  title = '';
  description = '';
  creating = false;

  // Use enums directly
  status: TaskStatus = TaskStatus.PENDING;
  category: TaskCategory = TaskCategory.WORK;

  statuses = Object.values(TaskStatus) as TaskStatus[];
  categories = Object.values(TaskCategory) as TaskCategory[];

  constructor(private taskService: TaskService, private cdr: ChangeDetectorRef) {}

  createTask() {
    if (!this.title.trim() || this.creating) return;

    this.creating = true;

    this.taskService.createTask({
      title: this.title,
      description: this.description,
      status: this.status,
      category: this.category
    }).subscribe({
      next: () => {
        // Reset form
        this.title = '';
        this.description = '';
        this.status = TaskStatus.PENDING;
        this.category = TaskCategory.WORK;
        this.creating = false;

        // Notify task list to refresh
        this.taskService.notifyTasksRefresh();
        this.cdr.detectChanges();
      },
      error: (err: unknown) => {
        console.error('Create task failed', err);
        this.creating = false;
      }
    });
  }
}
