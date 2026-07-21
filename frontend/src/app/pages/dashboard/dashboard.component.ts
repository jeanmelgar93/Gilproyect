import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: string;
  roles: Array<'user' | 'admin'>;
}

const MENU: ItemMenu[] = [
  { ruta: 'usuarios', etiqueta: 'Usuarios', icono: '👥', roles: ['admin'] },
  { ruta: 'productos', etiqueta: 'Productos', icono: '📦', roles: ['admin'] },
  { ruta: 'categorias', etiqueta: 'Categorías', icono: '🏷️', roles: ['admin'] },
  { ruta: 'carrito', etiqueta: 'Carrito', icono: '🛒', roles: ['user'] },
  { ruta: 'pedidos', etiqueta: 'Pedidos', icono: '📋', roles: ['user', 'admin'] },
  { ruta: 'pagos', etiqueta: 'Pagos', icono: '💳', roles: ['user', 'admin'] },
  { ruta: 'resenas', etiqueta: 'Reseñas', icono: '⭐', roles: ['user', 'admin'] },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly menuAbierto = signal(false);

  protected get menu(): ItemMenu[] {
    const rol = this.auth.rol();
    return MENU.filter((item) => rol && item.roles.includes(rol as 'user' | 'admin'));
  }

  toggleMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
