// import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
// import { Subscription } from 'rxjs';
// import { TaskService } from '../task.service';
// import { TaskDto } from '@org/data';
// import { TaskStatus } from '../../../../../../../../../libs/data/enums/task-status.enum';
// import { TaskCategory } from '../../../../../../../../../libs/data/enums/task-category.enum';

// @Component({
//   standalone: true,
//   selector: 'app-task-list',
//   imports: [CommonModule, FormsModule, DragDropModule],
//   template: `
//   <div class="kanban-board">
//     <div
//       class="kanban-column"
//       *ngFor="let status of statuses"
//       [id]="status"
//       cdkDropList
//       [cdkDropListData]="tasksByStatus[status]"
//       [cdkDropListConnectedTo]="connectedLists"
//       (cdkDropListDropped)="drop($event, status)"
//     >
//       <h3>{{ status }}</h3>

//       <div *ngIf="tasksByStatus[status].length === 0">
//         No tasks
//       </div>

//       <div *ngFor="let task of tasksByStatus[status]" cdkDrag>
//         <!-- VIEW MODE -->
//         <div *ngIf="editingTaskId !== task.id" class="task-card">
//           <div class="task-header">
//             <b>{{ task.title }}</b>
//           </div>

//           <div class="task-meta">
//             <small>Created by: {{ task.ownerId }}</small>
//           </div>

//           <p class="task-desc" *ngIf="task.description">
//             {{ task.description }}
//           </p>

//           <div class="task-actions">
//             <button (click)="edit(task)">Edit</button>
//             <button (click)="delete(task.id)">Delete</button>
//           </div>
//         </div>

//         <!-- EDIT MODE -->
//         <div *ngIf="editingTaskId === task.id" class="task-edit">
//           <input [(ngModel)]="editTitle" placeholder="Title" />
//           <textarea [(ngModel)]="editDescription" placeholder="Description"></textarea>

//           <select [(ngModel)]="editStatus">
//             <option *ngFor="let s of statuses" [ngValue]="s">{{ s }}</option>
//           </select>

//           <select [(ngModel)]="editCategory">
//             <option *ngFor="let c of categories" [ngValue]="c">{{ c }}</option>
//           </select>

//           <button (click)="update(task)">Save</button>
//           <button (click)="cancelEdit()">Cancel</button>
//         </div>
//       </div>
//     </div>
//   </div>
// `,
// styles: [`
//   .kanban-board {
//     display: flex;
//     gap: 16px;
//   }

//   .kanban-column {
//     flex: 1;
//     background: #f4f4f4;
//     padding: 8px;
//     border-radius: 4px;
//     min-height: 200px;
//   }

//   [cdkDrag] {
//     background: white;
//     margin-bottom: 8px;
//     padding: 8px;
//     border-radius: 6px;
//     cursor: grab;
//   }

//   .task-header {
//     font-size: 14px;
//     margin-bottom: 4px;
//   }

//   .task-meta {
//     font-size: 11px;
//     color: #666;
//     margin-bottom: 6px;
//   }

//   .task-desc {
//     font-size: 13px;
//     margin-bottom: 8px;
//     color: #333;
//   }

//   .task-actions button {
//     margin-right: 4px;
//   }

//   input, textarea, select {
//     display: block;
//     margin-bottom: 6px;
//     width: 100%;
//   }
// `]
// })
// export class TaskListComponent implements OnInit, OnDestroy {
//   tasks: TaskDto[] = [];
//   tasksByStatus: { [key in TaskStatus]: TaskDto[] } = {
//     [TaskStatus.PENDING]: [],
//     [TaskStatus.IN_PROGRESS]: [],
//     [TaskStatus.DONE]: []
//   };

//   statuses = Object.values(TaskStatus) as TaskStatus[];
//   categories = Object.values(TaskCategory) as TaskCategory[];
//   connectedLists: string[] = [];

//   editingTaskId: string | null = null;
//   editTitle = '';
//   editDescription = '';
//   editStatus: TaskStatus = TaskStatus.PENDING;
//   editCategory: TaskCategory = TaskCategory.WORK;

//   private sub?: Subscription;

//   constructor(private taskService: TaskService, private cdr: ChangeDetectorRef) {}

//   ngOnInit() {
//     // Set connected lists for CDK drag & drop
//     this.connectedLists = this.statuses.map(s => s);

//     this.loadTasks();

//     this.sub = this.taskService.onTasksRefresh().subscribe(() => this.loadTasks());
//   }

//   loadTasks() {
//     this.taskService.getTasks().subscribe(tasks => {
//       this.tasks = tasks;

//       // Clear arrays but keep reference to satisfy CDK
//       Object.values(TaskStatus).forEach(status => this.tasksByStatus[status] = []);

//       tasks.forEach(t => {
//         this.tasksByStatus[t.status].push(t);
//       });

//       this.cdr.detectChanges();
//     });
//   }

//   edit(task: TaskDto) {
//     this.editingTaskId = task.id;
//     this.editTitle = task.title;
//     this.editDescription = task.description || '';
//     this.editStatus = task.status;
//     this.editCategory = task.category;
//   }

//   update(task: TaskDto) {
//     this.taskService.updateTask(task.id, {
//       title: this.editTitle,
//       description: this.editDescription,
//       status: this.editStatus,
//       category: this.editCategory
//     }).subscribe({
//       next: updated => {
//         this.editingTaskId = null;
//         // Update local task to avoid reloading all tasks
//         const idx = this.tasks.findIndex(t => t.id === updated.id);
//         if (idx !== -1) this.tasks[idx] = updated;
//         this.loadTasks();
//       },
//       error: err => console.error('Update failed', err)
//     });
//   }

//   cancelEdit() {
//     this.editingTaskId = null;
//   }

//   delete(id: string) {
//     if (!confirm('Are you sure you want to delete this task?')) return;
//     this.taskService.deleteTask(id).subscribe(() => this.taskService.notifyTasksRefresh());
//   }

//   drop(event: CdkDragDrop<TaskDto[]>, newStatus: TaskStatus) {
//     // Same column → just reorder (no backend call)
//     if (event.previousContainer === event.container) {
//       moveItemInArray(
//         event.container.data,
//         event.previousIndex,
//         event.currentIndex
//       );
//       return;
//     }
  
//     const prevList = event.previousContainer.data;
//     const currList = event.container.data;
  
//     const task = prevList[event.previousIndex];
  
//     const previousStatus = task.status;
//     const previousIndex = event.previousIndex;
  
//     // ---- Optimistic UI update ----
//     task.status = newStatus;
  
//     transferArrayItem(
//       prevList,
//       currList,
//       event.previousIndex,
//       event.currentIndex
//     );
  
//     // ---- Backend update ----
//     this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
//       next: updatedTask => {
//         // Sync master list
//         const idx = this.tasks.findIndex(t => t.id === updatedTask.id);
//         if (idx !== -1) {
//           this.tasks[idx] = updatedTask;
//         }
//         this.cdr.detectChanges();
//       },
  
//       error: err => {
//         console.error('Status update failed, rolling back UI', err);
  
//         // ---- ROLLBACK ----
//         task.status = previousStatus;
  
//         transferArrayItem(
//           currList,
//           prevList,
//           event.currentIndex,
//           previousIndex
//         );
  
//         this.cdr.detectChanges();
//       }
//     });
//   }
  
//   // drop(event: CdkDragDrop<TaskDto[]>, newStatus: TaskStatus) {
//   //   if (event.previousContainer === event.container) {
//   //     // Reorder within same column
//   //     moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
//   //   } else {
//   //     const task = event.previousContainer.data[event.previousIndex];

//   //     // Optimistically update status
//   //     task.status = newStatus;

//   //     // Move in arrays
//   //     transferArrayItem(
//   //       event.previousContainer.data,
//   //       event.container.data,
//   //       event.previousIndex,
//   //       event.currentIndex
//   //     );

//   //     // Update backend
//   //     this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
//   //       next: updatedTask => {
//   //         // Keep master list consistent
//   //         const idx = this.tasks.findIndex(t => t.id === updatedTask.id);
//   //         if (idx !== -1) this.tasks[idx] = updatedTask;
//   //         this.cdr.detectChanges();
//   //       },
//   //       error: err => console.error('Failed to update task status', err)
//   //     });
//   //   }
//   // }

//   ngOnDestroy() {
//     this.sub?.unsubscribe();
//   }
// }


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
