import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from '../../api.service';

@Component({
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside>
        <div class="logo"><span>SJ</span><b>Store Jamla</b></div>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">Vue d'ensemble</a>
          <a routerLink="/sales" routerLinkActive="active">Ventes</a>
          @if (role() === 'seller' || role() === 'admin') { <a routerLink="/distributor" routerLinkActive="active">Distributeur</a> }
          @if (role() === 'admin') { <a routerLink="/admin" routerLinkActive="active">Administration</a> }
        </nav>
        <button class="logout" (click)="logout()">Déconnexion</button>
      </aside>
      <main><header><div><small>Bienvenue</small><h3>{{ name() }}</h3></div><button class="mobile-logout" (click)="logout()">Quitter</button><div class="avatar">{{ initials() }}</div></header><section class="content"><router-outlet /></section></main>
    </div>
  `,
  styleUrl: './shell.scss'
})
export class ShellComponent implements OnInit {
  name = signal('');
  role = signal('');
  initials = signal('');
  private api = inject(ApiService);
  private router = inject(Router);

  ngOnInit() {
    this.api.me().subscribe({
      next: (r) => {
        this.name.set(r.user.name); this.role.set(r.user.role);
        this.initials.set(r.user.name.split(' ').map((p: string) => p[0]).join('').slice(0, 2).toUpperCase());
      },
      error: () => this.router.navigate(['/login'])
    });
  }
  logout() { this.api.logout().subscribe(() => this.router.navigate(['/login'])); }
}
