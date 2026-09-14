import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  signal,
} from '@angular/core'; // 👈 OnChanges agregado al import
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Employee, EmpleadoConRol, EmployeesService } from '../../services/employees.service';
import { Rol, RolesService } from '../../../roles/services/roles.service'; // 👈 usa el RolesService real

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-form.html',
  styleUrls: ['./employee-form.css'],
})
export class EmployeeForm implements OnInit, OnChanges {
  // 👈 OnChanges agregado al implements
  @Input() employee: Employee = {
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    telefono: '',
    curp: '',
    estado: true,
    rolId: undefined, // 👈 nuevo campo inicializado
  };

  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  // 👇 Recibe el mensaje de error del backend desde employees-page (ej: CURP duplicada)
  @Input() errorBackend: string | null = null;

  @Output() save = new EventEmitter<Employee>();
  @Output() close = new EventEmitter<void>();

  // EMITE EL EVENTO CUANDO EL USUARIO CONFIRMA EL CAMBIO DE ROL
  @Output() cambiarRol = new EventEmitter<{ claveEmpleado: string; claveRol: string }>();

  // EMITE EL EVENTO CUANDO EL USUARIO CONFIRMA REACTIVAR UN EMPLEADO INACTIVO
  // INCLUYE EL ROL SELECCIONADO EN EL FORMULARIO Y EL ROL ACTUAL DEL EMPLEADO INACTIVO
  @Output() reactivarEmpleado = new EventEmitter<{
    empleado: EmpleadoConRol;
    rolSeleccionado: string | number | undefined;
  }>();

  errores: { [key: string]: string } = {};

  // 👇 Bloquea el botón mientras se procesa el submit para evitar doble envío
  enviando = false;

  // 👇 Lista de roles que se carga desde el RolesService real (localhost:5041/api/Roles)
  roles: Rol[] = [];
  cargandoRoles = false;

  // ROL ORIGINAL DEL EMPLEADO AL ABRIR EL FORMULARIO — PARA DETECTAR SI CAMBIO
  rolOriginal: string | number | undefined = undefined;

  // CONTROLA LA VISIBILIDAD DEL MODAL DE CONFIRMACION DE CAMBIO DE ROL
  showConfirmRolModal = false;

  // CONTROLA LA VISIBILIDAD DEL MODAL DE REACTIVAR EMPLEADO INACTIVO
  // SIGNAL — SE ACTUALIZA DENTRO DEL SUBSCRIBE Y DISPARA CHANGE DETECTION INMEDIATAMENTE
  showReactivarModal = signal(false);

  // EMPLEADO INACTIVO ENCONTRADO POR CURP — AHORA ES EmpleadoConRol PARA TENER rolActual
  // SIGNAL — SE ACTUALIZA DENTRO DEL SUBSCRIBE Y DISPARA CHANGE DETECTION INMEDIATAMENTE
  empleadoInactivoEncontrado = signal<EmpleadoConRol | null>(null);

  // MENSAJE DE ERROR LOCAL PARA MOSTRAR DENTRO DEL FORMULARIO SIN DEPENDER DEL PADRE
  // SIGNAL — SE ACTUALIZA DENTRO DEL SUBSCRIBE Y DISPARA CHANGE DETECTION INMEDIATAMENTE
  errorLocal = signal<string | null>(null);

  constructor(
    private rolesService: RolesService,
    private empleadosService: EmployeesService,
  ) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  // 👇 Se reactiva cuando el visible cambia a false (formulario cerrado)
  // Esto resetea el estado "enviando" para la próxima vez que se abra
  ngOnChanges(changes: SimpleChanges): void {
    if (!this.visible) {
      this.enviando = false;
      this.showConfirmRolModal = false;
      // RESET DE SIGNALS AL CERRAR EL FORMULARIO
      this.showReactivarModal.set(false);
      this.empleadoInactivoEncontrado.set(null);
      this.errorLocal.set(null);
    }
    // 👇 si hay un error del backend, libera el botón
    if (changes['errorBackend'] && changes['errorBackend'].currentValue) {
      this.enviando = false;
    }
    // GUARDA EL ROL ORIGINAL CUANDO SE ABRE EL FORMULARIO EN MODO EDICION
    if (changes['employee'] && this.mode === 'edit') {
      this.rolOriginal = this.employee.rolId;
    }
  }

  // 👇 Carga roles reales desde la API; si falla, el select queda vacío con mensaje de error
  cargarRoles(): void {
    this.cargandoRoles = true;
    this.rolesService.getRoles().subscribe({
      next: (data) => {
        this.roles = data;
        this.cargandoRoles = false;
      },
      error: () => {
        // ⚠️ Si la API de roles falla, el select queda vacío
        console.warn('No se pudo cargar roles desde API.');
        this.roles = [];
        this.cargandoRoles = false;
      },
    });
  }

  limpiarError(campo: string) {
    if (this.errores[campo]) delete this.errores[campo];
  }

  validarCampos(): boolean {
    this.errores = {};

    if (!this.employee.nombre?.trim()) this.errores['nombre'] = 'El nombre es obligatorio.';

    if (!this.employee.apellido_paterno?.trim())
      this.errores['apellido_paterno'] = 'El apellido paterno es obligatorio.';

    const telefonoLimpio = this.employee.telefono?.replace(/\D/g, '');
    if (!telefonoLimpio || telefonoLimpio.length !== 10)
      this.errores['telefono'] = 'El teléfono debe tener exactamente 10 dígitos.';

    const curpRegex = /^[A-Z]{4}\d{6}[A-Z]{6}[A-Z0-9]{2}$/;
    if (!this.employee.curp || !curpRegex.test(this.employee.curp.toUpperCase()))
      this.errores['curp'] = 'CURP inválida. Ejemplo: GALJ900101HVZRPN01';

    // 👇 Validación del rol — opcional, descomenta si quieres hacerlo obligatorio
    // if (!this.employee.rolId)
    //   this.errores['rolId'] = 'Debes seleccionar un rol.';

    return Object.keys(this.errores).length === 0;
  }

  // DETECTA SI EL ROL CAMBIO RESPECTO AL ROL ORIGINAL
  rolCambio(): boolean {
    return (
      this.mode === 'edit' &&
      this.rolOriginal !== undefined &&
      this.employee.rolId !== undefined &&
      this.employee.rolId !== this.rolOriginal
    );
  }

  onSubmit() {
    // 👇 Si ya se está enviando, ignorar clicks adicionales
    console.log('SUBMIT — enviando:', this.enviando);
    if (this.enviando) return;

    if (!this.validarCampos()) return;

    // LIMPIAR ERROR LOCAL AL INTENTAR NUEVO SUBMIT
    this.errorLocal.set(null);

    // SI ES MODO CREAR VERIFICAR SI YA EXISTE UN EMPLEADO CON ESA CURP
    if (this.mode === 'create') {
      this.empleadosService.buscarPorCurp(this.employee.curp).subscribe({
        next: (empleadoExistente) => {
          console.log('EMPLEADO ENCONTRADO:', empleadoExistente);

          if (empleadoExistente) {
            // SI EXISTE Y ESTA INACTIVO MOSTRAR MODAL DE REACTIVAR
            if (!empleadoExistente.estado) {
              // EMPLEADO INACTIVO ENCONTRADO — GUARDAMOS EmpleadoConRol COMPLETO
              // SIGNALS ACTUALIZAN LA VISTA INMEDIATAMENTE SIN ESPERAR EL CICLO DE CD
              this.empleadoInactivoEncontrado.set(empleadoExistente);
              this.showReactivarModal.set(true);
              return;
            }
            // SI EXISTE Y ESTA ACTIVO MOSTRAR ERROR LOCAL
            // SIGNAL DISPARA CHANGE DETECTION INMEDIATAMENTE DENTRO DEL SUBSCRIBE
            this.errorLocal.set(
              'Ya existe un empleado activo con esta CURP. Si deseas modificarlo, búscalo en la tabla y usa el botón de editar.',
            );
            this.enviando = false;
            return;
          }
          // SI NO EXISTE CREAR NORMALMENTE
          this.crearEmpleado();
        },
        error: () => {
          // SI FALLA LA BUSQUEDA INTENTAR CREAR DE TODAS FORMAS
          this.crearEmpleado();
        },
      });
      return;
    }

    // SI ES MODO EDITAR VERIFICAR SI EL ROL CAMBIO
    if (this.rolCambio()) {
      this.showConfirmRolModal = true;
      return;
    }

    // 👇 Bloquear botón inmediatamente para evitar doble submit
    this.enviando = true;
    console.log('EMITIENDO save');

    this.employee.telefono = this.employee.telefono.replace(/\D/g, '');
    this.employee.curp = this.employee.curp.toUpperCase();

    this.save.emit(this.employee);
  }

  // CREA EL EMPLEADO NORMALMENTE
  private crearEmpleado() {
    this.enviando = true;
    this.employee.telefono = this.employee.telefono.replace(/\D/g, '');
    this.employee.curp = this.employee.curp.toUpperCase();
    this.save.emit(this.employee);
  }

  // CONFIRMA REACTIVAR AL EMPLEADO INACTIVO ENCONTRADO POR CURP
  // EMITE EL EMPLEADO COMPLETO CON ROL ACTUAL Y EL ROL SELECCIONADO EN EL FORMULARIO
  confirmarReactivar() {
    // LEER EL SIGNAL CON () PARA OBTENER EL VALOR ACTUAL
    this.showReactivarModal.set(false);
    console.log('ROL SELECCIONADO AL REACTIVAR:', this.employee.rolId);
    console.log('ROL ACTUAL DEL EMPLEADO INACTIVO:', this.empleadoInactivoEncontrado()?.rolActual);
    const empleado = this.empleadoInactivoEncontrado();
    if (empleado) {
      this.reactivarEmpleado.emit({
        empleado,
        rolSeleccionado: this.employee.rolId,
      });
    }
  }

  // CANCELA LA REACTIVACION Y CIERRA EL MODAL
  cancelarReactivar() {
    this.showReactivarModal.set(false);
    this.empleadoInactivoEncontrado.set(null);
  }

  // CONFIRMA EL CAMBIO DE ROL DESDE EL MODAL
  confirmarCambioRol() {
    this.showConfirmRolModal = false;
    this.enviando = true;

    this.employee.telefono = this.employee.telefono.replace(/\D/g, '');
    this.employee.curp = this.employee.curp.toUpperCase();

    // EMITE LOS DATOS DEL EMPLEADO PARA ACTUALIZAR
    this.save.emit(this.employee);

    // EMITE EL EVENTO DE CAMBIO DE ROL AL PADRE
    if (this.employee.claveEmpleado && this.employee.rolId) {
      this.cambiarRol.emit({
        claveEmpleado: this.employee.claveEmpleado,
        claveRol: String(this.employee.rolId),
      });
    }
  }

  // CANCELA EL CAMBIO DE ROL Y RESTAURA EL ROL ORIGINAL
  cancelarCambioRol() {
    this.showConfirmRolModal = false;
    this.employee.rolId = this.rolOriginal;
  }

  onClose() {
    this.errores = {};
    this.enviando = false; // 👈 resetea al cerrar manualmente
    this.showConfirmRolModal = false;
    // RESET DE SIGNALS AL CERRAR MANUALMENTE
    this.showReactivarModal.set(false);
    this.empleadoInactivoEncontrado.set(null);
    this.errorLocal.set(null);
    this.close.emit();
  }
}
