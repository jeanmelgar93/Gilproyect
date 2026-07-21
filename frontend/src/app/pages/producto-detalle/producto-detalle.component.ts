import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { CarritoService } from '../../core/services/carrito.service';
import { ResenaService } from '../../core/services/resena.service';
import { AuthService } from '../../core/services/auth.service';
import { Producto } from '../../core/models/producto.model';
import { Categoria } from '../../core/models/categoria.model';
import { Resena } from '../../core/models/resena.model';
import { Usuario } from '../../core/models/usuario.model';
import { ToastService } from '../../shared/services/toast.service';
import { mensajeDeError } from '../../shared/utils/error.util';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [RouterLink, DecimalPipe, ReactiveFormsModule],
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.scss',
})
export class ProductoDetalleComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productoService = inject(ProductoService);
  private readonly carritoService = inject(CarritoService);
  private readonly resenaService = inject(ResenaService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  protected readonly producto = signal<Producto | null>(null);
  protected readonly resenas = signal<Resena[]>([]);
  protected readonly cargando = signal(true);
  protected readonly enviandoResena = signal(false);

  protected readonly formResena = this.fb.nonNullable.group({
    calificacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comentario: ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.productoService.obtener(id).subscribe({
      next: (res) => {
        this.producto.set(res.data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
    this.cargarResenas(id);
  }

  private cargarResenas(productoId: string): void {
    this.resenaService.listar(productoId).subscribe({ next: (res) => this.resenas.set(res.data) });
  }

  nombreCategoria(producto: Producto): string {
    const cat = producto.categoria as Categoria;
    return typeof cat === 'object' ? cat?.nombre : '';
  }

  nombreAutor(resena: Resena): string {
    const usuario = resena.usuario as Usuario;
    return typeof usuario === 'object' ? usuario?.nombre : 'Usuario';
  }

  agregarAlCarrito(): void {
    const producto = this.producto();
    if (!producto) return;

    if (!this.auth.isLoggedIn()) {
      this.toast.info('Inicia sesión para agregar productos al carrito');
      this.router.navigate(['/login']);
      return;
    }

    this.carritoService.agregar(producto._id, 1).subscribe({
      next: () => this.toast.exito(`"${producto.nombre}" agregado al carrito`),
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo agregar el producto')),
    });
  }

  enviarResena(): void {
    const producto = this.producto();
    if (!producto || this.formResena.invalid) {
      this.formResena.markAllAsTouched();
      return;
    }

    this.enviandoResena.set(true);
    const { calificacion, comentario } = this.formResena.getRawValue();

    this.resenaService.crear(producto._id, comentario, calificacion).subscribe({
      next: (res) => {
        this.enviandoResena.set(false);
        this.toast.exito(res.mensaje);
        this.formResena.reset({ calificacion: 5, comentario: '' });
        this.cargarResenas(producto._id);
      },
      error: (err) => {
        this.enviandoResena.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo registrar la reseña'));
      },
    });
  }
}
