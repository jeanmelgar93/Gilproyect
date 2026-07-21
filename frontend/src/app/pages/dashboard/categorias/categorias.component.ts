import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Categoria } from '../../../core/models/categoria.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './categorias.component.html',
})
export class CategoriasComponent implements OnInit {
  private readonly categoriaService = inject(CategoriaService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly modalAbierto = signal(false);
  protected readonly editando = signal<Categoria | null>(null);
  protected readonly busqueda = signal('');

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    descripcion: [''],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    const filtros: Record<string, string> = {};
    if (this.busqueda()) filtros['nombre'] = this.busqueda();
    this.categoriaService.listar(filtros).subscribe({
      next: (res) => {
        this.categorias.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar las categorías'));
      },
    });
  }

  buscar(valor: string): void {
    this.busqueda.set(valor);
    this.cargar();
  }

  abrirCrear(): void {
    this.editando.set(null);
    this.form.reset({ nombre: '', descripcion: '' });
    this.modalAbierto.set(true);
  }

  abrirEditar(categoria: Categoria): void {
    this.editando.set(categoria);
    this.form.reset({ nombre: categoria.nombre, descripcion: categoria.descripcion ?? '' });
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
      ? this.categoriaService.actualizar(editando._id, valores)
      : this.categoriaService.crear(valores);

    peticion.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.toast.exito(res.mensaje);
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo guardar la categoría'));
      },
    });
  }

  async eliminar(categoria: Categoria): Promise<void> {
    const confirmado = await this.confirm.pedir(`¿Eliminar la categoría "${categoria.nombre}"?`);
    if (!confirmado) return;

    this.categoriaService.eliminar(categoria._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar la categoría')),
    });
  }
}
