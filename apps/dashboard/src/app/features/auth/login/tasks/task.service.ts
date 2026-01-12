// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { TaskDto } from '@org/data';
// import { Observable, Subject } from 'rxjs';

// @Injectable({ providedIn: 'root' })
// export class TaskService {
//   private baseUrl = '/api/tasks';

//   // refresh notifier
//   private refreshTasks$ = new Subject<void>();

//   constructor(private http: HttpClient) {}

//   getTasks(): Observable<TaskDto[]> {
//     return this.http.get<TaskDto[]>(this.baseUrl);
//   }

//   createTask(payload: Partial<TaskDto>): Observable<TaskDto> {
//     return this.http.post<TaskDto>(this.baseUrl, payload);
//   }

//   deleteTask(id: string): Observable<void> {
//     return this.http.delete<void>(`${this.baseUrl}/${id}`);
//   }

//   // expose refresh observable
//   onTasksRefresh(): Observable<void> {
//     return this.refreshTasks$.asObservable();
//   }

//   // emit refresh event
//   notifyTasksRefresh() {
//     this.refreshTasks$.next();
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TaskDto } from '@org/data';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private baseUrl = '/api/tasks';

  // refresh notifier
  private refreshTasks$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  /** Fetch all tasks */
  getTasks(): Observable<TaskDto[]> {
    return this.http.get<TaskDto[]>(this.baseUrl);
  }

  /** Create a new task */
  createTask(payload: Partial<TaskDto>): Observable<TaskDto> {
    return this.http.post<TaskDto>(this.baseUrl, payload);
  }

  /** Update an existing task */
  updateTask(id: string, payload: Partial<TaskDto>): Observable<TaskDto> {
    return this.http.put<TaskDto>(`${this.baseUrl}/${id}`, payload);
  }

  /** Delete a task */
  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Observable to listen for task refresh events */
  onTasksRefresh(): Observable<void> {
    return this.refreshTasks$.asObservable();
  }

  /** Notify subscribers that tasks have changed */
  notifyTasksRefresh() {
    this.refreshTasks$.next();
  }
}
