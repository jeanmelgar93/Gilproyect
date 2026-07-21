import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Resena } from '../models/resena.model';

@Injectable({ providedIn: 'root' })
export class ResenaService {
  private readonly baseUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  listar(productoId?: string): Observable<ApiResponse<Resena[]>> {
    const query = productoId ? `?producto=${productoId}` : '';
    return this.http.get<ApiResponse<Resena[]>>(`${this.baseUrl}${query}`);
  }

  crear(productoId: string, comentario: string, calificacion: number): Observable<ApiResponse<Resena>> {
    return this.http.post<ApiResponse<Resena>>(this.baseUrl, { productoId, comentario, calificacion });
  }

  actualizar(id: string, comentario: string, calificacion: number): Observable<ApiResponse<Resena>> {
    return this.http.put<ApiResponse<Resena>>(`${this.baseUrl}/${id}`, { comentario, calificacion });
  }

  eliminar(id: string): Observable<ApiResponse<Resena>> {
    return this.http.delete<ApiResponse<Resena>>(`${this.baseUrl}/${id}`);
  }
}
