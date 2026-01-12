// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';
// import { AuthService } from '../../../core/auth/auth.service';

// @Component({
//   standalone: true,
//   selector: 'app-login',
//   imports: [CommonModule, FormsModule],
//   template: `
//     <h2>Login</h2>

//     <input [(ngModel)]="email" placeholder="Email" />
//     <input [(ngModel)]="password" type="password" placeholder="Password" />

//     <button (click)="login()">Login</button>
//   `,
// })
// export class LoginComponent {
//   email = '';
//   password = '';

//   constructor(
//     private auth: AuthService,
//     private router: Router
//   ) {}

//   login() {
//     this.auth.login(this.email, this.password).subscribe({
//       next: () => this.router.navigate(['/dashboard']),
//       error: () => alert('Invalid credentials'),
//     });
//   }
// }
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [CommonModule, FormsModule],
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => alert('Invalid credentials'),
    });
  }
}
