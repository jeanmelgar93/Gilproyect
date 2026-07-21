import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { EstadoPedido, Pedido } from '../models/pedido.model';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  listar(filtros: Record<string, string> = {}): Observable<ApiResponse<Pedido[]>> {
    const params = new URLSearchParams(filtros).toString();
    return this.http.get<ApiResponse<Pedido[]>>(`${this.baseUrl}${params ? '?' + params : ''}`);
  }

  // Checkout: genera el pedido a partir del carrito propio del usuario autenticado.
  confirmarCompra(): Observable<ApiResponse<Pedido>> {
    return this.http.post<ApiResponse<Pedido>>(this.baseUrl, {});
  }

  actualizarEstado(id: string, estado: EstadoPedido): Observable<ApiResponse<Pedido>> {
    return this.http.put<ApiResponse<Pedido>>(`${this.baseUrl}/${id}`, { estado });
  }

  eliminar(id: string): Observable<ApiResponse<Pedido>> {
    return this.http.delete<ApiResponse<Pedido>>(`${this.baseUrl}/${id}`);
  }
}
