import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Producto, ProductoForm } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly baseUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  listar(filtros: Record<string, string> = {}): Observable<ApiResponse<Producto[]>> {
    const params = new URLSearchParams(filtros).toString();
    return this.http.get<ApiResponse<Producto[]>>(`${this.baseUrl}${params ? '?' + params : ''}`);
  }

  obtener(id: string): Observable<ApiResponse<Producto>> {
    return this.http.get<ApiResponse<Producto>>(`${this.baseUrl}/${id}`);
  }

  crear(producto: ProductoForm): Observable<ApiResponse<Producto>> {
    return this.http.post<ApiResponse<Producto>>(this.baseUrl, producto);
  }

  actualizar(id: string, producto: ProductoForm): Observable<ApiResponse<Producto>> {
    return this.http.put<ApiResponse<Producto>>(`${this.baseUrl}/${id}`, producto);
  }

  eliminar(id: string): Observable<ApiResponse<Producto>> {
    return this.http.delete<ApiResponse<Producto>>(`${this.baseUrl}/${id}`);
  }
}
