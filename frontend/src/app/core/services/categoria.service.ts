import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Categoria, CategoriaForm } from '../models/categoria.model';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  listar(filtros: Record<string, string> = {}): Observable<ApiResponse<Categoria[]>> {
    const params = new URLSearchParams(filtros).toString();
    return this.http.get<ApiResponse<Categoria[]>>(`${this.baseUrl}${params ? '?' + params : ''}`);
  }

  crear(categoria: CategoriaForm): Observable<ApiResponse<Categoria>> {
    return this.http.post<ApiResponse<Categoria>>(this.baseUrl, categoria);
  }

  actualizar(id: string, categoria: CategoriaForm): Observable<ApiResponse<Categoria>> {
    return this.http.put<ApiResponse<Categoria>>(`${this.baseUrl}/${id}`, categoria);
  }

  eliminar(id: string): Observable<ApiResponse<Categoria>> {
    return this.http.delete<ApiResponse<Categoria>>(`${this.baseUrl}/${id}`);
  }
}
