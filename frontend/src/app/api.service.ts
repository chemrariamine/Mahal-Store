import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly baseUrl = 'http://localhost:3000/api';

  login(email: string, password: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, { email, password }, { withCredentials: true });
  }
  me() { return this.http.get<any>(`${this.baseUrl}/auth/me`, { withCredentials: true }); }
  logout() { return this.http.post<any>(`${this.baseUrl}/auth/logout`, {}, { withCredentials: true }); }
  categories() { return this.http.get<any[]>(`${this.baseUrl}/catalog/categories`, { withCredentials: true }); }
  products(params: any = {}) { return this.http.get<any[]>(`${this.baseUrl}/catalog/products`, { params, withCredentials: true }); }
  createOrder(customerName: string, items: any[], pricingMode: 'seller' | 'distributor' = 'seller') {
    return this.http.post<any>(`${this.baseUrl}/orders`, { customerName, items, pricingMode }, { withCredentials: true });
  }
  mine() { return this.http.get<any[]>(`${this.baseUrl}/orders/mine`, { withCredentials: true }); }
  dashboard() { return this.http.get<any>(`${this.baseUrl}/admin/dashboard`, { withCredentials: true }); }
  allOrders(seller = '', pricingMode = '') {
    const params = new URLSearchParams();
    if (seller) params.set('seller', seller);
    if (pricingMode) params.set('pricingMode', pricingMode);
    const query = params.toString();
    return this.http.get<any[]>(`${this.baseUrl}/admin/orders${query ? '?' + query : ''}`, { withCredentials: true });
  }
  confirmOrder(id: string) { return this.http.patch<any>(`${this.baseUrl}/admin/orders/${id}/confirm`, {}, { withCredentials: true }); }
  createCategory(name: string) { return this.http.post<any>(`${this.baseUrl}/admin/categories`, { name }, { withCredentials: true }); }
  updateCategory(id: string, name: string) { return this.http.patch<any>(`${this.baseUrl}/admin/categories/${id}`, { name }, { withCredentials: true }); }
  deleteCategory(id: string) { return this.http.delete<any>(`${this.baseUrl}/admin/categories/${id}`, { withCredentials: true }); }
  createProduct(product: any) { return this.http.post<any>(`${this.baseUrl}/admin/products`, product, { withCredentials: true }); }
  updateProduct(id: string, product: any) { return this.http.patch<any>(`${this.baseUrl}/admin/products/${id}`, product, { withCredentials: true }); }
  deleteProduct(id: string) { return this.http.delete<any>(`${this.baseUrl}/admin/products/${id}`, { withCredentials: true }); }
  sellers() { return this.http.get<any[]>(`${this.baseUrl}/admin/sellers`, { withCredentials: true }); }
  createSeller(seller: any) { return this.http.post<any>(`${this.baseUrl}/admin/sellers`, seller, { withCredentials: true }); }
  deleteSeller(id: string) { return this.http.delete<any>(`${this.baseUrl}/admin/sellers/${id}`, { withCredentials: true }); }
  backup() { return this.http.post<any>(`${this.baseUrl}/admin/backup`, {}, { withCredentials: true }); }
}
