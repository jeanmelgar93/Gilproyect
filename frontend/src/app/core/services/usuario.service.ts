import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Usuario, UsuarioForm } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  listar(filtros: Record<string, string> = {}): Observable<ApiResponse<Usuario[]>> {
    const params = new URLSearchParams(filtros).toString();
    return this.http.get<ApiResponse<Usuario[]>>(`${this.baseUrl}${params ? '?' + params : ''}`);
  }

  crear(usuario: UsuarioForm): Observable<ApiResponse<Usuario>> {
    return this.http.post<ApiResponse<Usuario>>(this.baseUrl, usuario);
  }

  actualizar(id: string, usuario: UsuarioForm): Observable<ApiResponse<Usuario>> {
    return this.http.put<ApiResponse<Usuario>>(`${this.baseUrl}/${id}`, usuario);
  }

  eliminar(id: string): Observable<ApiResponse<Usuario>> {
    return this.http.delete<ApiResponse<Usuario>>(`${this.baseUrl}/${id}`);
  }
}
