import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../api.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-title"><div><span>POINT DE VENTE</span><h1>{{ distributor ? 'Vente distributeur' : 'Nouvelle vente' }}</h1></div></div>
    <div class="sales-layout">
      <section class="catalog">
        <div class="filters"><input [(ngModel)]="search" (ngModelChange)="load()" placeholder="Rechercher un produit"><select [(ngModel)]="category" (ngModelChange)="load()"><option value="">Toutes les catégories</option>@for(c of categories;track c._id){<option [value]="c._id">{{c.name}}</option>}</select></div>
        @if(distributor){<div class="distributor-banner">Prix distributeur : réduction de 20 MAD sur chaque produit</div>}
        <div class="grid">@for(p of products;track p._id){<article><div class="icon">{{p.name[0]}}</div><div><h3>{{p.name}}</h3><p>{{p.category?.name}}</p><small>{{p.stock}} en stock</small></div><b>@if(distributor){<span class="old-price">{{p.price}} MAD</span>}<strong [class.distributor-price]="distributor">{{displayPrice(p)}} MAD</strong></b><button [disabled]="p.stock===0" (click)="add(p)">Ajouter</button></article>}</div>
      </section>
      <aside class="cart"><h2>Commande</h2><label>Nom du client</label><input [(ngModel)]="customerName" (ngModelChange)="saveDraft()" placeholder="Nom complet"><div class="items">@for(i of cart;track i.product._id){<div class="item"><span>{{i.product.name}}</span><div><button (click)="change(i,-1)">−</button><b>{{i.quantity}}</b><button (click)="change(i,1)">+</button></div><strong>{{displayPrice(i.product)*i.quantity}} MAD</strong><button class="remove" (click)="remove(i)">×</button></div>}@if(!cart.length){<p class="empty">Votre panier est vide</p>}</div><div class="total"><span>Total</span><strong>{{total}} MAD</strong></div><button class="send" [disabled]="!cart.length||!customerName" (click)="submit()">Envoyer la commande</button><p class="message">{{message}}</p></aside>
      @if(invoice){<div class="invoice-overlay" role="dialog" aria-modal="true"><article class="invoice"><button class="close" (click)="invoice=null">×</button><div class="invoice-head"><div><small>FACTURE</small><h2>Store Jamla</h2></div><b>#{{invoice._id?.slice(-6)?.toUpperCase()}}</b></div><p>Client : <b>{{invoice.customerName}}</b></p><table><thead><tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead><tbody>@for(item of invoice.items;track item.product){<tr><td>{{item.name}}</td><td>{{item.quantity}}</td><td>{{item.price}} MAD</td><td>{{item.price*item.quantity}} MAD</td></tr>}</tbody></table><div class="invoice-total">Total TTC <b>{{invoice.total}} MAD</b></div><button class="print" (click)="printInvoice()">Imprimer la facture</button></article></div>}
    </div>
  `,
  styleUrl: './sales.scss'
})
export class SalesComponent implements OnInit {
  categories: any[] = []; products: any[] = []; cart: any[] = [];
  search = ''; category = ''; customerName = ''; message = '';
  invoice: any = null;
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  distributor = false;

  ngOnInit() {
    this.api.categories().subscribe(d => this.categories = d);
    this.route.data.subscribe((data) => {
      this.distributor = data['distributor'] === true;
      this.restoreDraft();
      this.load();
    });
  }
  displayPrice(product: any) { return this.distributor ? Math.max(0, Number(product.price) - 20) : Number(product.price); }
  load() { this.api.products({ search: this.search, ...(this.category ? { category: this.category } : {}) }).subscribe(d => this.products = d); }
  get draftKey() { return `store-jamla:${this.distributor ? 'distributor' : 'seller'}:draft`; }

  restoreDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(this.draftKey) || 'null');
      if (draft) {
        this.customerName = draft.customerName || '';
        this.cart = Array.isArray(draft.cart) ? draft.cart : [];
      }
    } catch {
      localStorage.removeItem(this.draftKey);
    }
  }

  saveDraft() {
    localStorage.setItem(this.draftKey, JSON.stringify({
      customerName: this.customerName,
      cart: this.cart
    }));
  }

  add(p: any) {
    const found = this.cart.find(i => i.product._id === p._id);
    if (found) { if(found.quantity < p.stock) found.quantity++; }
    else this.cart.push({ product:p, quantity:1 });
    this.saveDraft();
  }
  change(i: any, delta: number) {
    i.quantity += delta;
    if(i.quantity <= 0) this.remove(i);
    if(i.quantity > i.product.stock) i.quantity = i.product.stock;
    this.saveDraft();
  }
  remove(i: any) { this.cart = this.cart.filter(x => x !== i); this.saveDraft(); }
  get total() { return this.cart.reduce((sum,i) => sum + this.displayPrice(i.product)*i.quantity, 0); }
  submit() {
    const items = this.cart.map(i => ({ productId:i.product._id, quantity:i.quantity }));
    this.api.createOrder(this.customerName, items, this.distributor ? 'distributor' : 'seller').subscribe({
      next: (order) => {
        this.message='Commande envoyée';
        this.invoice=order;
        this.cart=[];
        this.customerName='';
        localStorage.removeItem(this.draftKey);
        this.load();
      },
      error: (e) => this.message=e.error?.message || 'Erreur'
    });
  }
  printInvoice() { window.print(); }
}
