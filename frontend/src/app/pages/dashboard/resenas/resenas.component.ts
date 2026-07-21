import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ResenaService } from '../../../core/services/resena.service';
import { PedidoService } from '../../../core/services/pedido.service';
import { AuthService } from '../../../core/services/auth.service';
import { Resena } from '../../../core/models/resena.model';
import { Usuario } from '../../../core/models/usuario.model';
import { Producto } from '../../../core/models/producto.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

interface ProductoComprado {
  id: string;
  nombre: string;
}

@Component({
  selector: 'app-resenas',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './resenas.component.html',
})
export class ResenasComponent implements OnInit {
  private readonly resenaService = inject(ResenaService);
  private readonly pedidoService = inject(PedidoService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly resenas = signal<Resena[]>([]);
  protected readonly productosComprados = signal<ProductoComprado[]>([]);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly modalAbierto = signal(false);
  protected readonly editando = signal<Resena | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    productoId: ['', [Validators.required]],
    calificacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comentario: ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit(): void {
    this.cargar();
    if (this.auth.tieneRol('user')) {
      this.cargarProductosComprados();
    }
  }

  cargar(): void {
    this.cargando.set(true);
    this.resenaService.listar().subscribe({
      next: (res) => {
        this.resenas.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar las reseñas'));
      },
    });
  }

  private cargarProductosComprados(): void {
    this.pedidoService.listar().subscribe({
      next: (res) => {
        const elegibles = res.data.filter((p) => ['Pagado', 'Enviado', 'Entregado'].includes(p.estado));
        const mapa = new Map<string, string>();
        elegibles.forEach((pedido) => pedido.productos.forEach((item) => mapa.set(item.producto, item.nombre)));
        this.productosComprados.set(Array.from(mapa, ([id, nombre]) => ({ id, nombre })));
      },
    });
  }

  puedeGestionar(resena: Resena): boolean {
    if (this.auth.tieneRol('admin')) return true;
    const usuario = resena.usuario as Usuario;
    const id = typeof usuario === 'object' ? usuario._id : usuario;
    return id === this.auth.usuario()?.id;
  }

  nombreAutor(resena: Resena): string {
    const usuario = resena.usuario as Usuario;
    return typeof usuario === 'object' ? usuario?.nombre : '—';
  }

  nombreProducto(resena: Resena): string {
    const producto = resena.producto as Producto;
    return typeof producto === 'object' ? producto?.nombre : '—';
  }

  abrirCrear(): void {
    this.editando.set(null);
    this.form.reset({ productoId: '', calificacion: 5, comentario: '' });
    this.modalAbierto.set(true);
  }

  abrirEditar(resena: Resena): void {
    this.editando.set(resena);
    this.form.reset({ productoId: '', calificacion: resena.calificacion, comentario: resena.comentario });
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  guardar(): void {
    const editando = this.editando();

    if (!editando && this.form.controls.productoId.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.form.controls.comentario.invalid || this.form.controls.calificacion.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    const { productoId, calificacion, comentario } = this.form.getRawValue();

    const peticion = editando
      ? this.resenaService.actualizar(editando._id, comentario, calificacion)
      : this.resenaService.crear(productoId, comentario, calificacion);

    peticion.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.toast.exito(res.mensaje);
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo guardar la reseña'));
      },
    });
  }

  async eliminar(resena: Resena): Promise<void> {
    const confirmado = await this.confirm.pedir('¿Eliminar esta reseña?');
    if (!confirmado) return;

    this.resenaService.eliminar(resena._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar la reseña')),
    });
  }
}
