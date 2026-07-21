import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Rol, Usuario } from '../models/usuario.model';

interface AuthPayload {
  token: string;
  usuario: { id: string; nombre: string; email: string; rol: Rol };
}

const TOKEN_KEY = 'shopsmart_token';
const USUARIO_KEY = 'shopsmart_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly usuarioSignal = signal<AuthPayload['usuario'] | null>(this.leerUsuarioGuardado());

  readonly usuario = this.usuarioSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.usuarioSignal());
  readonly rol = computed<Rol | null>(() => this.usuarioSignal()?.rol ?? null);

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<ApiResponse<AuthPayload>> {
    return this.http
      .post<ApiResponse<AuthPayload>>(`${this.baseUrl}/login`, { email, password })
      .pipe(tap((res) => this.guardarSesion(res.data)));
  }

  register(nombre: string, email: string, password: string): Observable<ApiResponse<AuthPayload>> {
    return this.http
      .post<ApiResponse<AuthPayload>>(`${this.baseUrl}/register`, { nombre, email, password })
      .pipe(tap((res) => this.guardarSesion(res.data)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    this.usuarioSignal.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  tieneRol(...roles: Rol[]): boolean {
    const rolActual = this.rol();
    return !!rolActual && roles.includes(rolActual);
  }

  private guardarSesion(payload: AuthPayload): void {
    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(payload.usuario));
    this.usuarioSignal.set(payload.usuario);
  }

  private leerUsuarioGuardado(): AuthPayload['usuario'] | null {
    const crudo = localStorage.getItem(USUARIO_KEY);
    if (!crudo) return null;
    try {
      return JSON.parse(crudo);
    } catch {
      return null;
    }
  }
}
