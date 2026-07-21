import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { EstadoPago, MetodoPago, Pago } from '../models/pago.model';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private readonly baseUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  listar(): Observable<ApiResponse<Pago[]>> {
    return this.http.get<ApiResponse<Pago[]>>(this.baseUrl);
  }

  registrarPago(pedidoId: string, metodo: MetodoPago): Observable<ApiResponse<{ pago: Pago; pedido: unknown }>> {
    return this.http.post<ApiResponse<{ pago: Pago; pedido: unknown }>>(this.baseUrl, { pedidoId, metodo });
  }

  actualizarEstado(id: string, estado: EstadoPago): Observable<ApiResponse<Pago>> {
    return this.http.put<ApiResponse<Pago>>(`${this.baseUrl}/${id}`, { estado });
  }

  eliminar(id: string): Observable<ApiResponse<Pago>> {
    return this.http.delete<ApiResponse<Pago>>(`${this.baseUrl}/${id}`);
  }
}
