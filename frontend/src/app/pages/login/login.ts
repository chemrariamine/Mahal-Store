import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../api.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <section class="brand-panel">
        <div class="brand-mark">SJ</div>
        <h1>Store Jamla</h1>
        <p>Gestion simple, claire et efficace de vos ventes.</p>
      </section>
      <section class="form-panel">
        <form (ngSubmit)="submit()">
          <span class="eyebrow">ESPACE PRIVE</span>
          <h2>Bienvenue</h2>
          <p>Connectez-vous à votre compte</p>
          <label>Adresse e-mail</label>
          <input type="email" [(ngModel)]="email" name="email" required placeholder="nom@store.ma">
          <label>Mot de passe</label>
          <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••">
          @if (error()) { <div class="error">{{ error() }}</div> }
          <button [disabled]="loading()">Se connecter</button>
          <small>Demo: admin@store.ma / admin123</small>
        </form>
      </section>
    </main>
  `,
  styleUrl: './login.scss'
})
export class LoginComponent {
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');
  private api = inject(ApiService);
  private router = inject(Router);

  submit() {
    this.loading.set(true);
    this.error.set('');
    this.api.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => this.error.set(e.error?.message || 'Connexion impossible'),
      complete: () => this.loading.set(false)
    });
  }
}
