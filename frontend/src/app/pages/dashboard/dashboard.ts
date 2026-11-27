import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../api.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page-title"><div><span>TABLEAU DE BORD</span><h1>Vue d'ensemble</h1></div></div>
    <div class="stats">
      <article><small>VENTES DU JOUR</small><strong>{{ data().todaySales || 0 }} MAD</strong></article>
      <article><small>COMMANDES EN ATTENTE</small><strong>{{ data().pending || 0 }}</strong></article>
      <article><small>PRODUITS DISPONIBLES</small><strong>{{ data().availableProducts || 0 }}</strong></article>
      <article><small>COMMANDES AUJOURD'HUI</small><strong>{{ data().todayOrders || 0 }}</strong></article>
    </div>
    <h2>Accès rapide</h2>
    <div class="quick">
      <a routerLink="/sales"><b>Nouvelle vente</b><span>Créer une commande</span></a>
      @if (data().pending !== undefined) { <a routerLink="/admin"><b>Gérer les commandes</b><span>Confirmer les ventes</span></a> }
    </div>
  `,
  styles: `
    .page-title span{color:var(--orange);font-size:12px;font-weight:800}.page-title h1{font:800 32px 'Manrope';margin:6px 0 24px}
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.stats article{background:white;border:1px solid var(--line);border-radius:14px;padding:22px}.stats small{color:var(--muted);font-weight:700}.stats strong{display:block;font:800 26px 'Manrope';margin-top:14px}
    h2{font:800 20px 'Manrope';margin-top:32px}.quick{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.quick a{background:white;border:1px solid var(--line);border-radius:14px;padding:20px;text-decoration:none;color:var(--ink)}.quick b,.quick span{display:block}.quick span{color:var(--muted);margin-top:6px}
    @media(max-width:900px){.stats{grid-template-columns:1fr 1fr}.quick{grid-template-columns:1fr}}
    @media(max-width:760px){
      .page-title h1{font-size:26px;margin-bottom:18px}
      .stats{grid-template-columns:1fr 1fr;gap:10px}
      .stats article{padding:15px}
      .stats strong{font-size:21px}
      .stats small{font-size:10px}
      h2{margin-top:24px}
      .quick{grid-template-columns:1fr}
      .quick a{min-height:74px}
    }
  `
})
export class DashboardComponent implements OnInit {
  data = signal<any>({});
  private api = inject(ApiService);
  ngOnInit() { this.api.dashboard().subscribe({ next: (d) => this.data.set(d), error: () => this.data.set({}) }); }
}
