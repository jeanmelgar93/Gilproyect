import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductoService } from '../../../core/services/producto.service';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Producto } from '../../../core/models/producto.model';
import { Categoria } from '../../../core/models/categoria.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './productos.component.html',
})
export class ProductosComponent implements OnInit {
  private readonly productoService = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly modalAbierto = signal(false);
  protected readonly editando = signal<Producto | null>(null);
  protected readonly busqueda = signal('');
  protected readonly filtroCategoria = signal('');

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    categoria: ['', [Validators.required]],
    imagen: [''],
  });

  ngOnInit(): void {
    this.categoriaService.listar().subscribe({ next: (res) => this.categorias.set(res.data) });
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    const filtros: Record<string, string> = {};
    if (this.busqueda()) filtros['nombre'] = this.busqueda();
    if (this.filtroCategoria()) filtros['categoria'] = this.filtroCategoria();

    this.productoService.listar(filtros).subscribe({
      next: (res) => {
        this.productos.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar los productos'));
      },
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
    return typeof cat === 'object' ? cat?.nombre : '—';
  }

  abrirCrear(): void {
    this.editando.set(null);
    this.form.reset({ nombre: '', descripcion: '', precio: 0, stock: 0, categoria: '', imagen: '' });
    this.modalAbierto.set(true);
  }

  abrirEditar(producto: Producto): void {
    this.editando.set(producto);
    const categoriaId = typeof producto.categoria === 'object' ? producto.categoria._id : producto.categoria;
    this.form.reset({
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? '',
      precio: producto.precio,
      stock: producto.stock,
      categoria: categoriaId,
      imagen: producto.imagen ?? '',
    });
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    const valores = this.form.getRawValue();
    const editando = this.editando();

    const peticion = editando
      ? this.productoService.actualizar(editando._id, valores)
      : this.productoService.crear(valores);

    peticion.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.toast.exito(res.mensaje);
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo guardar el producto'));
      },
    });
  }

  async eliminar(producto: Producto): Promise<void> {
    const confirmado = await this.confirm.pedir(`¿Eliminar el producto "${producto.nombre}"?`);
    if (!confirmado) return;

    this.productoService.eliminar(producto._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar el producto')),
    });
  }
}
