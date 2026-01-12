import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../../core/auth/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-audit-log',
  imports: [
    CommonModule,        // <-- fixes *ngIf, *ngFor, date pipe
    HttpClientModule
  ],
  templateUrl: './audit-log.component.html',
  styleUrls: ['./audit-log.component.css'],
})
export class AuditLogComponent implements OnInit {
  auditLogs: any[] = [];
  loading = false;
  error: string | null = null;

  private API = 'http://localhost:3000/api';

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.auth.user;

    // 🔐 OWNER-only UI restriction
    if (!user || user.role !== 'OWNER') {
      this.router.navigate(['/']);
      return;
    }

    this.fetchAuditLogs();
  }

  fetchAuditLogs() {
    this.loading = true;

    this.http.get<any[]>(`${this.API}/audit-logs`).subscribe({
      next: (logs) => {
        this.auditLogs = logs;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load audit logs';
        this.loading = false;
      },
    });
  }
}
