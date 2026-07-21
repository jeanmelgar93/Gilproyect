import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalogo' },

  // Público
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent) },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'catalogo',
    loadComponent: () => import('./pages/catalogo/catalogo.component').then((m) => m.CatalogoComponent),
  },
  {
    path: 'productos/:id',
    loadComponent: () =>
      import('./pages/producto-detalle/producto-detalle.component').then((m) => m.ProductoDetalleComponent),
  },

  // Panel protegido
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
      {
        path: 'usuarios',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./pages/dashboard/usuarios/usuarios.component').then((m) => m.UsuariosComponent),
      },
      {
        path: 'productos',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./pages/dashboard/productos/productos.component').then((m) => m.ProductosComponent),
      },
      {
        path: 'categorias',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./pages/dashboard/categorias/categorias.component').then((m) => m.CategoriasComponent),
      },
      {
        path: 'carrito',
        canActivate: [roleGuard(['user'])],
        loadComponent: () => import('./pages/dashboard/carrito/carrito.component').then((m) => m.CarritoComponent),
      },
      {
        path: 'pedidos',
        canActivate: [roleGuard(['user', 'admin'])],
        loadComponent: () => import('./pages/dashboard/pedidos/pedidos.component').then((m) => m.PedidosComponent),
      },
      {
        path: 'pagos',
        canActivate: [roleGuard(['user', 'admin'])],
        loadComponent: () => import('./pages/dashboard/pagos/pagos.component').then((m) => m.PagosComponent),
      },
      {
        path: 'resenas',
        canActivate: [roleGuard(['user', 'admin'])],
        loadComponent: () => import('./pages/dashboard/resenas/resenas.component').then((m) => m.ResenasComponent),
      },
    ],
  },

  { path: '**', redirectTo: 'catalogo' },
];
