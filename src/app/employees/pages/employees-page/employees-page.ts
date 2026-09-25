import { Component, OnInit, signal } from '@angular/core'; // SIGNAL REEMPLAZA NZONE Y CHANGEDETECTORREF - ANGULAR DETECTA CAMBIOS AUTOMATICAMENTE
import { CommonModule } from '@angular/common';
import { EmployeesToolbar } from '../../components/employees-toolbar/employees-toolbar';
import { EmployeeForm } from '../../components/employee-form/employee-form';
import { EmployeesTable } from '../../components/employees-table/employees-table';
import { Employee, EmpleadoConRol } from '../../services/employees.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { EmployeesService } from '../../services/employees.service';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-employees-page',
  standalone: true,
  imports: [
    CommonModule,
    EmployeesToolbar,
    EmployeesTable,
    EmployeeForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './employees-page.html',
  styleUrl: './employees-page.css',
})
export class EmployeesPage implements OnInit {
  // SIGNALS REEMPLAZAN PROPIEDADES NORMALES - ANGULAR DETECTA CAMBIOS AUTOMATICAMENTE
  employees = signal<EmpleadoConRol[]>([]);
  filteredEmployees = signal<EmpleadoConRol[]>([]);
  selectedEmployee = signal<Employee>(this.getEmptyEmployee());
  formMode = signal<'create' | 'edit'>('create');
  showForm = signal(false);

  // ESTADO DEL SIDEBAR TOMADO DIRECTAMENTE DEL SERVICE COMO SIGNAL
  get sidebarColapsado() {
    return this.sidebarService.colapsado();
  }

  // MODAL ELIMINAR
  showDeleteModal = signal(false);
  employeeToDelete = signal<EmpleadoConRol | null>(null);

  // MENSAJE DE ERROR DEL BACKEND PARA MOSTRAR EN EL FORMULARIO (EJ: CURP DUPLICADA)
  errorBackend = signal<string | null>(null);

  // MENSAJE DE ERROR DEL TOGGLE PARA MOSTRAR EN UN MODAL
  showToggleErrorModal = signal(false);
  toggleErrorMensaje = signal<string | null>(null);

  // MODAL DE CONFIRMACION PARA DESACTIVAR UN EMPLEADO
  showDesactivarModal = signal(false);
  employeeToDesactivar = signal<EmpleadoConRol | null>(null);

  // VIEWCHILD ELIMINADO - MUTARLO DIRECTAMENTE ROMPIA LA DETECCION DE CAMBIOS DE ANGULAR
  // EL NGONCHANGES DEL HIJO (EMPLOYEEFORM) YA RESETEA "ENVIANDO" CUANDO VISIBLE CAMBIA A FALSE

  constructor(
    private empleadosService: EmployeesService,
    private sidebarService: SidebarService,
  ) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.empleadosService.getEmpleadosConRol().subscribe({
      // SIGNAL.SET() NOTIFICA A ANGULAR AUTOMATICAMENTE SIN NECESITAR NZONE NI CHANGEDETECTORREF
      next: (data) => {
        this.employees.set([...data]);
        this.filteredEmployees.set([...data]);
      },
      error: () => {
        this.employees.set([]);
        this.filteredEmployees.set([]);
      },
    });
  }

  onSearch(searchTerm: string) {
    if (!searchTerm.trim()) {
      this.filteredEmployees.set([...this.employees()]);
      return;
    }
    const term = searchTerm.toLowerCase();
    this.filteredEmployees.set(
      this.employees().filter(
        (e) =>
          e.nombre.toLowerCase().includes(term) ||
          e.apellido_paterno.toLowerCase().includes(term) ||
          e.curp.toLowerCase().includes(term),
      ),
    );
  }

  openAddForm() {
    this.formMode.set('create');
    this.selectedEmployee.set(this.getEmptyEmployee());
    this.errorBackend.set(null); // LIMPIA ERROR AL ABRIR FORMULARIO
    this.showForm.set(true);
  }

  openEditForm(employee: EmpleadoConRol) {
    this.formMode.set('edit');
    this.selectedEmployee.set({ ...employee, rolId: employee.rolActual });
    this.errorBackend.set(null); // LIMPIA ERROR AL ABRIR FORMULARIO
    this.showForm.set(true);
  }

  saveEmployee(employee: Employee) {
    if (this.formMode() === 'create') {
      // GUARDAMOS ROLID ANTES DE LIMPIAR - LO NECESITAMOS PARA EL PASO 2
      const rolSeleccionado = employee.rolId;

      // LIMPIAMOS LOS CAMPOS QUE NO PERTENECEN AL EMPLEADODTO DEL BACKEND
      // ROLID Y ROLNOMBRE SON SOLO DEL FRONTEND - EL BACKEND NO LOS CONOCE Y TIRA 500
      const empleadoPayload = {
        nombre: employee.nombre,
        apellido_paterno: employee.apellido_paterno,
        apellido_materno: employee.apellido_materno,
        telefono: employee.telefono,
        curp: employee.curp,
        estado: employee.estado,
      };

      // PASO 1: CREAR EL EMPLEADO SOLO CON LOS CAMPOS QUE ESPERA EL BACKEND
      this.empleadosService.createEmpleado(empleadoPayload as Employee).subscribe({
        next: (nuevo) => {
          // PASO 2: SI SE SELECCIONO UN ROL ASIGNARLO AUTOMATICAMENTE USANDO LA CLAVE DEL EMPLEADO RECIEN CREADO
          // ROLID CONTIENE LA CLAVEROL (EJ: "ADM-001") SELECCIONADA EN EL FORMULARIO
          if (rolSeleccionado && nuevo.claveEmpleado) {
            this.empleadosService
              .assignRol(nuevo.claveEmpleado, String(rolSeleccionado))
              .subscribe({
                next: () => {
                  // EMPLEADO CREADO Y ROL ASIGNADO CORRECTAMENTE
                  this.loadEmployees();
                  this.cerrarFormulario();
                },
                error: (err) => {
                  // EL EMPLEADO SE CREO PERO FALLO LA ASIGNACION DEL ROL
                  console.error('Error al asignar rol:', err);
                  this.cerrarFormulario();
                },
              });
          } else {
            // NO SE SELECCIONO ROL
            this.loadEmployees();
            this.cerrarFormulario();
          }
        },
        error: (err) => {
          // EL BACKEND MANDA "ERROR INTERNO: P0001: ERROR: YA EXISTE UN EMPLEADO CON EL CURP X"
          // EXTRAEMOS SOLO LA PARTE UTIL DESPUES DEL ULTIMO "ERROR:"
          const mensajeRaw: string = err?.error?.mensaje || '';
          const mensajeLimpio = mensajeRaw.includes('Error:')
            ? (mensajeRaw.split('Error:').pop()?.trim() ?? 'Error al registrar el empleado.')
            : mensajeRaw || 'Error al registrar el empleado.';

          this.errorBackend.set(mensajeLimpio);
          // ENVIANDO SE RESETEA AUTOMATICAMENTE VIA NGONCHANGES CUANDO VISIBLE CAMBIA
          // YA NO SE NECESITA MUTAR EMPLOYEEFORMREF DIRECTAMENTE
          console.error('Error al crear:', err);
        },
      });
    } else {
      if (employee.claveEmpleado) {
        // PAYLOAD SOLO CON LOS CAMPOS QUE ESPERA EL BACKEND - SIN ROLID NI ROLNOMBRE
        const empleadoPayload = {
          nombre: employee.nombre,
          apellido_paterno: employee.apellido_paterno,
          apellido_materno: employee.apellido_materno,
          telefono: employee.telefono,
          curp: employee.curp,
          estado: employee.estado,
        };
        this.empleadosService
          .updateEmpleado(employee.claveEmpleado, empleadoPayload as Employee)
          .subscribe({
            next: () => {
              this.loadEmployees();
              this.cerrarFormulario();
            },
            error: (err) => {
              // EL BACKEND MANDA "ERROR INTERNO: P0001: ERROR: YA EXISTE UN EMPLEADO CON EL CURP X"
              // EXTRAEMOS SOLO LA PARTE UTIL DESPUES DEL ULTIMO "ERROR:"
              const mensajeRaw: string = err?.error?.mensaje || '';
              const mensajeLimpio = mensajeRaw.includes('Error:')
                ? (mensajeRaw.split('Error:').pop()?.trim() ?? 'Error al actualizar el empleado.')
                : mensajeRaw || 'Error al actualizar el empleado.';

              this.errorBackend.set(mensajeLimpio);
              // ENVIANDO SE RESETEA AUTOMATICAMENTE VIA NGONCHANGES CUANDO ERRORBACKEND CAMBIA
              console.error('Error al actualizar:', err);
            },
          });
      }
    }
  }

  // MANEJA EL CAMBIO DE ROL DESDE EL FORMULARIO DE EDICION
  onCambiarRol(evento: { claveEmpleado: string; claveRol: string }) {
    this.empleadosService.cambiarRol(evento.claveEmpleado, evento.claveRol).subscribe({
      next: () => {
        // ROL CAMBIADO CORRECTAMENTE - RECARGAR LA LISTA
        this.loadEmployees();
      },
      error: (err) => {
        // SI EL SP LANZA UN ERROR LO MOSTRAMOS EN EL FORMULARIO
        const mensajeRaw: string = err?.error?.mensaje || '';
        const mensajeLimpio = mensajeRaw.includes('Error:')
          ? (mensajeRaw.split('Error:').pop()?.trim() ?? 'Error al cambiar el rol.')
          : mensajeRaw || 'Error al cambiar el rol.';
        this.errorBackend.set(mensajeLimpio);
      },
    });
  }

  // REACTIVA UN EMPLEADO INACTIVO ENCONTRADO POR CURP
  // COMPARA CLAVEROL VS CLAVEROL - NO NOMBREROL VS CLAVEROL
  onReactivateEmployee(evento: {
    empleado: EmpleadoConRol;
    rolSeleccionado: string | number | undefined;
  }) {
    const { empleado, rolSeleccionado } = evento;

    if (empleado.claveEmpleado) {
      // CERRAR EL FORMULARIO ANTES DE CUALQUIER COSA
      this.cerrarFormulario();

      this.empleadosService.toggleEstado(empleado.claveEmpleado, true).subscribe({
        next: () => {
          // COMPARAR CLAVEROL VS CLAVEROL - NO NOMBREROL VS CLAVEROL
          // SI SON DIFERENTES LLAMAR A CAMBIAR ROL
          // SI SON IGUALES NO LLAMAR - EL SP YA REABRE LA TUPLA EXISTENTE
          const rolSeleccionadoStr = rolSeleccionado ? String(rolSeleccionado) : null;
          const claveRolActualStr = empleado.claveRolActual
            ? String(empleado.claveRolActual)
            : null;

          if (rolSeleccionadoStr && claveRolActualStr && rolSeleccionadoStr !== claveRolActualStr) {
            // ROL DIFERENTE - CAMBIAR ROL DESPUES DE REACTIVAR
            this.empleadosService.cambiarRol(empleado.claveEmpleado, rolSeleccionadoStr).subscribe({
              next: () => {
                // EMPLEADO REACTIVADO Y ROL CAMBIADO CORRECTAMENTE
                this.loadEmployees();
              },
              error: (err) => {
                // SI FALLA EL CAMBIO DE ROL IGUAL RECARGAMOS
                console.error('Error al cambiar rol al reactivar:', err);
                this.loadEmployees();
              },
            });
          } else {
            // ROL IGUAL O NO SE SELECCIONO - REACTIVAR CON EL ULTIMO ROL
            this.loadEmployees();
          }
        },
        error: (err) => {
          // SI EL SP LANZA UN ERROR SE MUESTRA EN UN MODAL
          const mensajeRaw: string = err?.error?.mensaje || '';
          const mensajeLimpio = mensajeRaw.includes('Error:')
            ? (mensajeRaw.split('Error:').pop()?.trim() ?? 'Error al reactivar el empleado.')
            : mensajeRaw || 'Error al reactivar el empleado.';
          this.toggleErrorMensaje.set(mensajeLimpio);
          this.showToggleErrorModal.set(true);
        },
      });
    }
  }

  // ABRE MODAL DE CONFIRMACION
  deleteEmployee(employee: EmpleadoConRol) {
    this.employeeToDelete.set(employee);
    this.showDeleteModal.set(true);
  }

  // CONFIRMA ELIMINACION
  confirmDelete() {
    if (this.employeeToDelete()?.claveEmpleado) {
      this.empleadosService.deleteEmpleado(this.employeeToDelete()!.claveEmpleado!).subscribe({
        next: () => {
          // SETTIMEOUT 0 FUERZA A ANGULAR A PROCESAR EL CAMBIO EN EL SIGUIENTE CICLO
          // EVITA EL PROBLEMA DE HIDRATACION SSR DONDE LA VISTA NO SE ACTUALIZA DE INMEDIATO
          this.loadEmployees();
          this.showDeleteModal.set(false);
          this.employeeToDelete.set(null);
        },
        error: (err) => console.error('Error al eliminar:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal.set(false);
    this.employeeToDelete.set(null);
  }

  // ABRE EL MODAL DE CONFIRMACION PARA DESACTIVAR UN EMPLEADO
  onToggleEstado(employee: EmpleadoConRol) {
    // SI EL EMPLEADO ESTA ACTIVO MOSTRAR MODAL DE CONFIRMACION
    if (employee.estado) {
      this.employeeToDesactivar.set(employee);
      this.showDesactivarModal.set(true);
      return;
    }
    // SI EL EMPLEADO ESTA INACTIVO REACTIVAR DIRECTAMENTE
    this.ejecutarToggle(employee, true);
  }

  // EJECUTA EL TOGGLE DE ESTADO
  ejecutarToggle(employee: EmpleadoConRol, nuevoEstado: boolean) {
    this.empleadosService.toggleEstado(employee.claveEmpleado, nuevoEstado).subscribe({
      next: () => {
        // RECARGAR LA LISTA COMPLETA PARA REFLEJAR EL CAMBIO INMEDIATAMENTE
        this.loadEmployees();
      },
      error: (err) => {
        // SI EL SP LANZA UN ERROR SE MUESTRA EN UN MODAL
        const mensajeRaw: string = err?.error?.mensaje || '';
        const mensajeLimpio = mensajeRaw.includes('Error:')
          ? (mensajeRaw.split('Error:').pop()?.trim() ?? 'Error al cambiar el estado.')
          : mensajeRaw || 'Error al cambiar el estado.';
        this.toggleErrorMensaje.set(mensajeLimpio);
        this.showToggleErrorModal.set(true);
      },
    });
  }

  // CONFIRMA LA DESACTIVACION DEL EMPLEADO
  confirmDeactivate() {
    if (this.employeeToDesactivar()) {
      this.showDesactivarModal.set(false);
      this.ejecutarToggle(this.employeeToDesactivar()!, false);
      this.employeeToDesactivar.set(null);
    }
  }

  // CANCELA LA DESACTIVACION DEL EMPLEADO
  cancelDeactivate() {
    this.showDesactivarModal.set(false);
    this.employeeToDesactivar.set(null);
  }

  // CIERRA EL MODAL DE ERROR DEL TOGGLE
  cerrarToggleErrorModal() {
    this.showToggleErrorModal.set(false);
    this.toggleErrorMensaje.set(null);
  }

  // YA NO MUTA EMPLOYEEFORMREF DIRECTAMENTE - SOLO CIERRA EL FORMULARIO
  // EL NGONCHANGES DEL HIJO RESETEA "ENVIANDO" CUANDO VISIBLE CAMBIA A FALSE
  // SETTIMEOUT 0 FUERZA A ANGULAR A PROCESAR SHOWFORM = FALSE EN EL SIGUIENTE CICLO DEL EVENT LOOP
  private cerrarFormulario() {
    this.closeForm();
  }

  closeForm() {
    this.showForm.set(false);
    this.errorBackend.set(null); // LIMPIA ERROR AL CERRAR
    this.selectedEmployee.set(this.getEmptyEmployee());
  }

  private getEmptyEmployee(): Employee {
    return {
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      telefono: '',
      curp: '',
      estado: true,
    };
  }
}
