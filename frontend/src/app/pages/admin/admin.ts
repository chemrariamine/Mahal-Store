import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../api.service';

@Component({
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page-title"><div><span>ADMINISTRATION</span><h1>Gestion</h1></div></div>
    <div class="tabs">
      <button [class.active]="tab==='orders'" (click)="tab='orders'">Commandes</button>
      <button [class.active]="tab==='distributor'" (click)="tab='distributor';loadDistributorOrders()">Distributeur</button>
      <button [class.active]="tab==='products'" (click)="tab='products'">Produits</button>
      <button [class.active]="tab==='categories'" (click)="tab='categories'">Catégories</button>
      <button [class.active]="tab==='sellers'" (click)="tab='sellers'">Vendeurs</button>
    </div>

    @if(tab==='orders'){
      <div class="panel"><table><thead><tr><th>Client</th><th>Vendeur</th><th>Total</th><th>Statut</th><th>Action</th></tr></thead><tbody>
      @for(o of orders;track o._id){<tr><td><b>{{o.customerName}}</b><small>{{o.createdAt|date:'dd/MM/yyyy HH:mm'}}</small></td><td>{{o.seller?.name}}</td><td>{{o.total}} MAD</td><td><span [class.confirmed]="o.status==='confirmed'">{{o.status==='confirmed'?'Confirmée':'En attente'}}</span></td><td>@if(o.status==='pending'){<button class="primary" (click)="confirm(o)">Confirmer</button>}</td></tr>}
      </tbody></table>
      </div>
    }
    @if(tab==='distributor'){
      <div class="panel"><table><thead><tr><th>Client</th><th>Vendeur</th><th>Mode</th><th>Total</th><th>Statut</th><th>Action</th></tr></thead><tbody>
      @for(o of distributorOrders;track o._id){<tr><td><b>{{o.customerName}}</b><small>{{o.createdAt|date:'dd/MM/yyyy HH:mm'}}</small></td><td>{{o.seller?.name}}</td><td><span>Distributeur</span></td><td>{{o.total}} MAD</td><td><span [class.confirmed]="o.status==='confirmed'">{{o.status==='confirmed'?'Confirmée':'En attente'}}</span></td><td>@if(o.status==='pending'){<button class="primary" (click)="confirm(o)">Confirmer</button>}</td></tr>}
      </tbody></table>@if(!distributorOrders.length){<p class="empty">Aucune commande distributeur</p>}</div>
    }
    @if(tab==='products'){
      <div class="panel">
        <form class="price-bar" (ngSubmit)="updateQuickPrice()"><b>Modifier rapidement un prix</b><select [(ngModel)]="priceEditor.productId" name="priceProduct" required><option value="">Sélectionner un produit</option>@for(p of products;track p._id){<option [value]="p._id">{{p.name}}</option>}</select><input [(ngModel)]="priceEditor.price" name="priceValue" type="number" min="0" step="0.01" placeholder="Nouveau prix" required><button class="primary">Appliquer</button></form>
        <form class="inline" (ngSubmit)="saveProduct()"><input [(ngModel)]="product.name" name="name" placeholder="Nom" required><input [(ngModel)]="product.price" name="price" type="number" placeholder="Prix" required><input [(ngModel)]="product.stock" name="stock" type="number" placeholder="Stock" required><select [(ngModel)]="product.category" name="category" required><option value="">Catégorie</option>@for(c of categories;track c._id){<option [value]="c._id">{{c.name}}</option>}</select><button class="primary">{{product._id?'Modifier':'Ajouter'}}</button></form>
        <table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Actions</th></tr></thead><tbody>@for(p of products;track p._id){<tr><td>{{p.name}}</td><td>{{p.category?.name}}</td><td>{{p.price}} MAD</td><td>{{p.stock}}</td><td><button (click)="editProduct(p)">Modifier</button><button class="danger" (click)="deleteProduct(p)">Supprimer</button></td></tr>}</tbody></table>
      </div>
    }
    @if(invoice){<div class="invoice-overlay" role="dialog" aria-modal="true"><article class="invoice"><button class="close" (click)="invoice=null">×</button><div class="invoice-head"><div><small>FACTURE CONFIRMÉE</small><h2>Store Jamla</h2></div><b>#{{invoice._id?.slice(-6)?.toUpper}}</b></div><p>Client : <b>{{invoice.customerName}}</b></p><p>Vendeur : <b>{{invoice.seller?.name}}</b></p><table><thead><tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead><tbody>@for(item of invoice.items;track item.product){<tr><td>{{item.name}}</td><td>{{item.quantity}}</td><td>{{item.price}} MAD</td><td>{{item.price*item.quantity}} MAD</td></tr>}</tbody></table><div class="invoice-total">Total TTC <b>{{invoice.total}} MAD</b></div><button class="print" (click)="printInvoice()">Imprimer la facture</button></article></div>}
    @if(tab==='categories'){
      <div class="panel narrow"><form class="inline" (ngSubmit)="saveCategory()"><input [(ngModel)]="categoryName" name="categoryName" placeholder="Nom de la catégorie" required><button class="primary">{{categoryId?'Modifier':'Ajouter'}}</button></form><div class="list">@for(c of categories;track c._id){<div><b>{{c.name}}</b><span><button (click)="editCategory(c)">Modifier</button><button class="danger" (click)="deleteCategory(c)">Supprimer</button></span></div>}</div></div>
    }
    @if(tab==='sellers'){
      <div class="panel narrow"><form class="inline" (ngSubmit)="saveSeller()"><input [(ngModel)]="seller.name" name="sellerName" placeholder="Nom" required><input [(ngModel)]="seller.email" name="sellerEmail" type="email" placeholder="Email" required><input [(ngModel)]="seller.password" name="sellerPassword" type="password" placeholder="Mot de passe" required><button class="primary">Créer</button></form><div class="list">@for(s of sellers;track s._id){<div><b>{{s.name}}</b><span>{{s.email}} <button class="danger" (click)="deleteSeller(s)">Supprimer</button></span></div>}</div></div>
    }
    <button class="backup" (click)="backup()">Créer une sauvegarde chiffrée</button><p class="message">{{message}}</p>
  `,
  styleUrl: './admin.scss'
})
export class AdminComponent implements OnInit {
  tab = 'orders';
  orders: any[] = []; distributorOrders: any[] = []; products: any[] = []; categories: any[] = []; sellers: any[] = [];
  product: any = { name:'', price:0, stock:0, category:'' };
  categoryName = ''; categoryId = '';
  seller: any = { name:'', email:'', password:'' };
  message = '';
  priceEditor: any = { productId:'', price:null };
  invoice: any = null;
  private api = inject(ApiService);

  ngOnInit() { this.load(); }
  load() {
    this.api.allOrders().subscribe(d => this.orders=d);
    this.loadDistributorOrders();
    this.api.products().subscribe(d => this.products=d);
    this.api.categories().subscribe(d => this.categories=d);
    this.api.sellers().subscribe(d => this.sellers=d);
  }
  loadDistributorOrders(){ this.api.allOrders('', 'distributor').subscribe(d => this.distributorOrders=d); }
  confirm(o:any){ this.api.confirmOrder(o._id).subscribe((order)=>{ this.invoice=order; this.load(); }); }
  updateQuickPrice(){
    if(!this.priceEditor.productId || this.priceEditor.price===null) return;
    this.api.updateProduct(this.priceEditor.productId,{price:Number(this.priceEditor.price)}).subscribe(()=>{
      this.priceEditor={productId:'',price:null};
      this.load();
      this.message='Prix du produit modifié';
    });
  }
  printInvoice(){ window.print(); }
  saveProduct(){ const done=()=>{this.product={name:'',price:0,stock:0,category:''};this.load();}; if(this.product._id) this.api.updateProduct(this.product._id,this.product).subscribe(done); else this.api.createProduct(this.product).subscribe(done); }
  editProduct(p:any){ this.product={...p,category:p.category?._id||p.category}; }
  deleteProduct(p:any){ this.api.deleteProduct(p._id).subscribe(()=>this.load()); }
  saveCategory(){ if(this.categoryId) this.api.updateCategory(this.categoryId,this.categoryName).subscribe(()=>{this.categoryName='';this.categoryId='';this.load();}); else this.api.createCategory(this.categoryName).subscribe(()=>{this.categoryName='';this.load();}); }
  editCategory(c:any){this.categoryId=c._id;this.categoryName=c.name;}
  deleteCategory(c:any){this.api.deleteCategory(c._id).subscribe({next:()=>this.load(),error:(e)=>this.message=e.error?.message||'Erreur'});}
  saveSeller(){this.api.createSeller(this.seller).subscribe(()=>{this.seller={name:'',email:'',password:''};this.load();});}
  deleteSeller(s:any){this.api.deleteSeller(s._id).subscribe(()=>this.load());}
  backup(){this.api.backup().subscribe(r=>this.message=r.message+' : '+r.filename);}
}
