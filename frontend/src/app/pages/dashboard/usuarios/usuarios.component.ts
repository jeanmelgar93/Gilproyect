import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UsuarioService } from '../../../core/services/usuario.service';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly modalAbierto = signal(false);
  protected readonly editando = signal<Usuario | null>(null);
  protected readonly busqueda = signal('');

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    rol: ['user' as Usuario['rol'], [Validators.required]],
    activo: [true],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    const filtros: Record<string, string> = {};
    if (this.busqueda()) filtros['nombre'] = this.busqueda();
    this.usuarioService.listar(filtros).subscribe({
      next: (res) => {
        this.usuarios.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar los usuarios'));
      },
    });
  }

  buscar(valor: string): void {
    this.busqueda.set(valor);
    this.cargar();
  }

  abrirCrear(): void {
    this.editando.set(null);
    this.form.reset({ nombre: '', email: '', password: '', rol: 'user', activo: true });
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.controls.password.updateValueAndValidity();
    this.modalAbierto.set(true);
  }

  abrirEditar(usuario: Usuario): void {
    this.editando.set(usuario);
    this.form.reset({ nombre: usuario.nombre, email: usuario.email, password: '', rol: usuario.rol, activo: usuario.activo });
    // En edición la contraseña es opcional: solo se envía si se completa.
    this.form.controls.password.setValidators([Validators.minLength(6)]);
    this.form.controls.password.updateValueAndValidity();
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
    const payload = { ...valores, password: valores.password || undefined };

    const peticion = editando
      ? this.usuarioService.actualizar(editando._id, payload)
      : this.usuarioService.crear(payload);

    peticion.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.toast.exito(res.mensaje);
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.guardando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo guardar el usuario'));
      },
    });
  }

  async eliminar(usuario: Usuario): Promise<void> {
    const confirmado = await this.confirm.pedir(`¿Eliminar al usuario "${usuario.nombre}"?`);
    if (!confirmado) return;

    this.usuarioService.eliminar(usuario._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar el usuario')),
    });
  }
}
