import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';
import { TaskService } from '../task.service';
import { TaskDto } from '@org/data';
import { TaskStatus } from '../../../../../../../../../libs/data/enums/task-status.enum';
import { TaskCategory } from '../../../../../../../../../libs/data/enums/task-category.enum';

@Component({
  standalone: true,
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
  imports: [CommonModule, FormsModule, DragDropModule],
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: TaskDto[] = [];
  tasksByStatus: { [key in TaskStatus]: TaskDto[] } = {
    [TaskStatus.PENDING]: [],
    [TaskStatus.IN_PROGRESS]: [],
    [TaskStatus.DONE]: []
  };

  statuses = Object.values(TaskStatus) as TaskStatus[];
  categories = Object.values(TaskCategory) as TaskCategory[];
  connectedLists: string[] = [];

  editingTaskId: string | null = null;
  editTitle = '';
  editDescription = '';
  editStatus: TaskStatus = TaskStatus.PENDING;
  editCategory: TaskCategory = TaskCategory.WORK;

  private sub?: Subscription;

  constructor(private taskService: TaskService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.connectedLists = this.statuses.map(s => s);
    this.loadTasks();

    this.sub = this.taskService.onTasksRefresh().subscribe(() => this.loadTasks());
  }

  loadTasks() {
    this.taskService.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      Object.values(TaskStatus).forEach(status => this.tasksByStatus[status] = []);
      tasks.forEach(t => this.tasksByStatus[t.status].push(t));
      this.cdr.detectChanges();
    });
  }

/**
   * UI-only helper
   * Converts creator email into display label
 */
    getCreatorLabel(task: TaskDto): string {
      if (!task.ownerEmail) return 'Unknown';
      
      return task.ownerEmail.split('@')[0];
    }

  edit(task: TaskDto) {
    this.editingTaskId = task.id;
    this.editTitle = task.title;
    this.editDescription = task.description || '';
    this.editStatus = task.status;
    this.editCategory = task.category;
  }

  update(task: TaskDto) {
    this.taskService.updateTask(task.id, {
      title: this.editTitle,
      description: this.editDescription,
      status: this.editStatus,
      category: this.editCategory
    }).subscribe({
      next: updated => {
        this.editingTaskId = null;
        const idx = this.tasks.findIndex(t => t.id === updated.id);
        if (idx !== -1) this.tasks[idx] = updated;
        this.loadTasks();
      },
      error: err => {
        console.error('Update failed', err);
        if (err.status === 403) {
          window.alert(err.error?.message || 'Forbidden: You cannot update this task.');
        } else {
          window.alert('Failed to update task. Please try again.');
        }
      }
    });
  }

  cancelEdit() {
    this.editingTaskId = null;
  }

  delete(id: string) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    this.taskService.deleteTask(id).subscribe({
      next: () => this.taskService.notifyTasksRefresh(),
      error: err => {
        console.error('Delete failed', err);
        if (err.status === 403) {
          window.alert(err.error?.message || 'Forbidden: You cannot delete this task.');
        } else {
          window.alert('Failed to delete task. Please try again.');
        }
      }
    });
  }

  drop(event: CdkDragDrop<TaskDto[]>, newStatus: TaskStatus) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const prevList = event.previousContainer.data;
    const currList = event.container.data;
    const task = prevList[event.previousIndex];
    const previousStatus = task.status;
    const previousIndex = event.previousIndex;

    // Optimistic UI update
    task.status = newStatus;
    transferArrayItem(prevList, currList, previousIndex, event.currentIndex);

    this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
      next: updatedTask => {
        const idx = this.tasks.findIndex(t => t.id === updatedTask.id);
        if (idx !== -1) this.tasks[idx] = updatedTask;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Status update failed, rolling back UI', err);
        // Rollback
        task.status = previousStatus;
        transferArrayItem(currList, prevList, event.currentIndex, previousIndex);
        this.cdr.detectChanges();

        if (err.status === 403) {
          window.alert(err.error?.message || 'Forbidden: You cannot change this task.');
        } else {
          window.alert('Failed to update task status. Please try again.');
        }
      }
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
