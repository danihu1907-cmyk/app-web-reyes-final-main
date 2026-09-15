import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Supplier } from '../../services/suppliers.service';
import { Representative } from '../../services/representatives.service';

@Component({
  selector: 'app-representatives-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './representatives-form.html',
  styleUrl: './representatives-form.css',
})
export class RepresentativesForm implements OnChanges {
  @Input() visible = false;
  @Input() proveedor: Supplier | null = null;

  @Output() save = new EventEmitter<Representative>();
  @Output() close = new EventEmitter<void>();

  errores: { [key: string]: string } = {};

  rep: Representative = this.getEmpty();

  // Calcula el nombre a mostrar según tipo de proveedor
  get nombreProveedor(): string {
    if (!this.proveedor) return '';
    return this.proveedor.tipo_proveedor === 'EMPRESA'
      ? (this.proveedor.razonSocial ?? '')
      : `${this.proveedor.nombre ?? ''} ${this.proveedor.apellidoPaterno ?? ''}`.trim();
  }

  ngOnChanges() {
    if (this.visible) {
      this.errores = {};
      this.rep = this.getEmpty();
    }
  }

  limpiarError(campo: string) {
    if (this.errores[campo]) delete this.errores[campo];
  }

  validateFields(): boolean {
    this.errores = {};

    if (!this.rep.nombre?.trim()) this.errores['nombre'] = 'El nombre es obligatorio.';

    if (!this.rep.apellidoPaterno?.trim())
      this.errores['apellidoPaterno'] = 'El apellido paterno es obligatorio.';

    const tel = this.rep.telefono?.replace(/\D/g, '');
    if (!tel || tel.length !== 10)
      this.errores['telefono'] = 'El teléfono debe tener exactamente 10 dígitos.';

    return Object.keys(this.errores).length === 0;
  }

  onSubmit() {
    if (!this.validateFields()) return;
    this.rep.claveProveedor = this.proveedor?.claveProveedor ?? '';
    this.rep.telefono = this.rep.telefono.replace(/\D/g, '');
    this.save.emit({ ...this.rep });
    this.rep = this.getEmpty();
  }

  onClose() {
    this.errores = {};
    this.rep = this.getEmpty();
    this.close.emit();
  }

  private getEmpty(): Representative {
    return {
      claveProveedor: '',
      nombre: '',
      apellidoPaterno: '',
      apellidoMaterno: null,
      telefono: '',
    };
  }
}
