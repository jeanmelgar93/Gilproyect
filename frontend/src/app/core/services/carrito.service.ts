import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Carrito } from '../models/carrito.model';

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private readonly baseUrl = `${environment.apiUrl}/cart`;

  constructor(private http: HttpClient) {}

  obtener(): Observable<ApiResponse<Carrito>> {
    return this.http.get<ApiResponse<Carrito>>(this.baseUrl);
  }

  agregar(productoId: string, cantidad = 1): Observable<ApiResponse<Carrito>> {
    return this.http.post<ApiResponse<Carrito>>(this.baseUrl, { productoId, cantidad });
  }

  actualizarCantidad(productoId: string, cantidad: number): Observable<ApiResponse<Carrito>> {
    return this.http.put<ApiResponse<Carrito>>(`${this.baseUrl}/${productoId}`, { cantidad });
  }

  quitar(productoId: string): Observable<ApiResponse<Carrito>> {
    return this.http.delete<ApiResponse<Carrito>>(`${this.baseUrl}/${productoId}`);
  }

  vaciar(): Observable<ApiResponse<Carrito>> {
    return this.http.delete<ApiResponse<Carrito>>(this.baseUrl);
  }
}
