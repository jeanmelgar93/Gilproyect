import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { CarritoService } from '../../core/services/carrito.service';
import { AuthService } from '../../core/services/auth.service';
import { Producto } from '../../core/models/producto.model';
import { Categoria } from '../../core/models/categoria.model';
import { ToastService } from '../../shared/services/toast.service';
import { mensajeDeError } from '../../shared/utils/error.util';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss',
})
export class CatalogoComponent implements OnInit {
  private readonly productoService = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly carritoService = inject(CarritoService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly cargando = signal(false);
  protected readonly busqueda = signal('');
  protected readonly filtroCategoria = signal('');

  ngOnInit(): void {
    this.categoriaService.listar().subscribe({ next: (res) => this.categorias.set(res.data) });
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    const filtros: Record<string, string> = { activo: 'true' };
    if (this.busqueda()) filtros['nombre'] = this.busqueda();
    if (this.filtroCategoria()) filtros['categoria'] = this.filtroCategoria();

    this.productoService.listar(filtros).subscribe({
      next: (res) => {
        this.productos.set(res.data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  buscar(valor: string): void {
    this.busqueda.set(valor);
    this.cargar();
  }

  filtrarPorCategoria(valor: string): void {
    this.filtroCategoria.set(valor);
    this.cargar();
  }

  nombreCategoria(producto: Producto): string {
    const cat = producto.categoria as Categoria;
    return typeof cat === 'object' ? cat?.nombre : '';
  }

  agregarAlCarrito(producto: Producto): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Inicia sesión para agregar productos al carrito');
      this.router.navigate(['/login']);
      return;
    }
    if (!this.auth.tieneRol('user')) {
      this.toast.info('Solo los clientes pueden comprar. Inicia sesión con una cuenta de cliente.');
      return;
    }

    this.carritoService.agregar(producto._id, 1).subscribe({
      next: () => this.toast.exito(`"${producto.nombre}" agregado al carrito`),
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo agregar el producto')),
    });
  }
}
