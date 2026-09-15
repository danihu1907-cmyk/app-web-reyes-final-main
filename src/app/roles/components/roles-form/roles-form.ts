import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Rol } from '../../services/roles.service';

@Component({
  selector: 'app-roles-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './roles-form.html',
  styleUrl: './roles-form.css',
})
export class RolesForm {
  @Input() visible = false;

  @Output() save = new EventEmitter<Omit<Rol, 'claveRol'>>();
  @Output() close = new EventEmitter<void>();

  errores: { [key: string]: string } = {};

  rol: Omit<Rol, 'claveRol'> = this.getEmpty();

  limpiarError(campo: string) {
    if (this.errores[campo]) delete this.errores[campo];
  }

  validateFields(): boolean {
    this.errores = {};

    if (!this.rol.nombre?.trim()) this.errores['nombre'] = 'El nombre del rol es obligatorio.';

    if (!this.rol.descripcion?.trim())
      this.errores['descripcion'] = 'La descripción es obligatoria.';

    return Object.keys(this.errores).length === 0;
  }

  onSubmit() {
    if (!this.validateFields()) return;
    // fecha_creacion y activo se inyectan aquí internamente antes de emitir
    this.save.emit({
      ...this.rol,
      activo: true,
      fecha_creacion: new Date().toISOString().split('T')[0],
    });
    this.rol = this.getEmpty();
  }

  onClose() {
    this.errores = {};
    this.rol = this.getEmpty();
    this.close.emit();
  }

  private getEmpty(): Omit<Rol, 'claveRol'> {
    return {
      nombre: '',
      descripcion: '',
      // activo y fecha_creacion se mandan en onSubmit(), no se exponen al usuario
      activo: true,
      fecha_creacion: '',
    };
  }
}
