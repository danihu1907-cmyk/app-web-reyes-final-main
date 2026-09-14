// src/app/employees/components/employees-table/employees-table.ts
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee, EmpleadoConRol, EmpleadoRolHistorial } from '../../services/employees.service'; // 👈 importa EmpleadoConRol
import { EmployeesService } from '../../services/employees.service';

@Component({
  selector: 'app-employees-table',
  imports: [CommonModule],
  templateUrl: './employees-table.html',
  styleUrls: ['./employees-table.css'], // 👈 corregido: debe ser styleUrls (plural)
})
export class EmployeesTable {
  @Input() employees: EmpleadoConRol[] = []; // 👈 ahora usa EmpleadoConRol
  @Output() edit = new EventEmitter<EmpleadoConRol>(); // 👈 ahora usa EmpleadoConRol
  @Output() delete = new EventEmitter<EmpleadoConRol>(); // 👈 ahora usa EmpleadoConRol
  @Output() toggleEstado = new EventEmitter<EmpleadoConRol>(); // EMITE EL EMPLEADO AL QUE SE LE CAMBIA EL ESTADO

  // SIGNALS PARA EL MODAL DEL HISTORIAL
  showHistorialModal = signal(false);
  historialEmpleado = signal<EmpleadoRolHistorial[]>([]);
  nombreEmpleadoHistorial = signal<string>('');
  cargandoHistorial = signal(false);
  errorHistorial = signal<string | null>(null);

  constructor(private empleadosService: EmployeesService) {}

  onEdit(employee: EmpleadoConRol) {
    // 👈 ahora usa EmpleadoConRol
    this.edit.emit(employee);
  }

  onDelete(employee: EmpleadoConRol) {
    // 👈 ahora usa EmpleadoConRol
    this.delete.emit(employee);
  }

  // ABRE EL MODAL Y CARGA EL HISTORIAL DE ROLES DEL EMPLEADO
  onVerHistorial(employee: EmpleadoConRol) {
    this.nombreEmpleadoHistorial.set(`${employee.nombre} ${employee.apellido_paterno}`);
    this.historialEmpleado.set([]);
    this.errorHistorial.set(null);
    this.cargandoHistorial.set(true);
    this.showHistorialModal.set(true);

    this.empleadosService.getHistorialRoles(employee.claveEmpleado).subscribe({
      next: (data) => {
        this.historialEmpleado.set(data);
        this.cargandoHistorial.set(false);
      },
      error: () => {
        this.errorHistorial.set('No se pudo cargar el historial de roles.');
        this.cargandoHistorial.set(false);
      },
    });
  }

  // CIERRA EL MODAL DEL HISTORIAL
  cerrarHistorial() {
    this.showHistorialModal.set(false);
    this.historialEmpleado.set([]);
    this.nombreEmpleadoHistorial.set('');
    this.errorHistorial.set(null);
  }

  // EMITE EL EVENTO TOGGLE AL PADRE CON EL EMPLEADO SELECCIONADO
  onToggleEstado(employee: EmpleadoConRol) {
    this.toggleEstado.emit(employee);
  }
}
