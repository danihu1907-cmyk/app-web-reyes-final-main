import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Employee {
  claveEmpleado?: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  telefono: string;
  curp: string;
  estado?: boolean;
  rolId?: number | string; // 👈 ID del rol que se envía al backend
  rolNombre?: string; // 👈 Nombre del rol que viene del backend para mostrar en tabla
}

// 👇 Nueva interfaz para los roles que vienen del backend
export interface Role {
  id: number | string;
  nombre: string;
}

// 👇 DTO para asignar rol a empleado — coincide con EmpleadoRolDTO del backend
export interface EmpleadoRolDTO {
  claveEmpleado: string;
  claveRol: string;
  fecha_inicio: string; // el backend acepta DateTime, mandamos ISO string
  fecha_fin?: string | null;
}

/// 👇 Interfaz que coincide con EmpleadoConRolDTO del backend
export interface EmpleadoConRol {
  claveEmpleado: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  telefono: string;
  curp: string;
  estado: boolean;
  rolActual: string; // 👈 nombre del rol que viene del JOIN
  // CLAVE DEL ROL ACTUAL — PARA COMPARAR SIN CONFUNDIR NOMBRE VS CLAVE
  claveRolActual?: string;
}

// INTERFAZ QUE COINCIDE CON EmpleadoRolHistorialDTO DEL BACKEND
export interface EmpleadoRolHistorial {
  claveRol: string;
  nombreRol: string;
  fecha_inicio: string;
  fecha_fin: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class EmployeesService {
  private apiUrl = 'http://localhost:5041/api/Empleado';
  private rolesUrl = 'http://localhost:5041/api/Roles'; // 👈 misma API, mismo puerto
  private empleadoRolUrl = 'http://localhost:5041/api/EmpleadoRol'; // 👈 endpoint para asignar rol

  constructor(private http: HttpClient) {}

  createEmpleado(emp: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, emp);
  }

  getEmpleados(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  // 👇 Obtiene empleados con su rol actual — GET api/Empleado/ConRol
  getEmpleadosConRol(): Observable<EmpleadoConRol[]> {
    return this.http.get<EmpleadoConRol[]>(`${this.apiUrl}/ConRol`);
  }

  // ✅ URL corregida
  updateEmpleado(claveEmpleado: string, emp: Employee): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizarEmpleado/${claveEmpleado}`, emp);
  }

  // ✅ URL corregida — ojo el controlador no tiene / antes de la clave
  deleteEmpleado(claveEmpleado: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminarEmpleado${claveEmpleado}`);
  }

  // 👇 Obtiene la lista de roles desde el backend (cuando tengas el endpoint listo)
  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(this.rolesUrl);
  }

  // 👇 Asigna un rol a un empleado — POST api/EmpleadoRol
  // fecha_inicio se inyecta automáticamente con la fecha actual, no la llena el usuario
  assignRol(claveEmpleado: string, claveRol: string): Observable<any> {
    const ahora = new Date();
    // 👇 Construimos la fecha con hora local (no UTC) para evitar el error "fecha futura"
    // que ocurre cuando el frontend está en UTC-6 y manda la hora en UTC al servidor
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const fechaLocal = `${anio}-${mes}-${dia}T00:00:00`; // 👈 medianoche hora local, nunca futura

    const dto: EmpleadoRolDTO = {
      claveEmpleado,
      claveRol,
      fecha_inicio: fechaLocal, // 👈 se manda automáticamente, el backend también la asigna si no llega
      fecha_fin: null,
    };
    return this.http.post<any>(this.empleadoRolUrl, dto);
  }

  // OBTIENE EL HISTORIAL DE ROLES DE UN EMPLEADO — GET api/Empleado/{clave}/historial
  getHistorialRoles(claveEmpleado: string): Observable<EmpleadoRolHistorial[]> {
    return this.http.get<EmpleadoRolHistorial[]>(`${this.apiUrl}/${claveEmpleado}/historial`);
  }

  // CAMBIA EL ESTADO ACTIVO O INACTIVO DE UN EMPLEADO — PATCH api/Empleado/{clave}/estado
  toggleEstado(claveEmpleado: string, nuevoEstado: boolean): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${claveEmpleado}/estado`, nuevoEstado);
  }

  // CAMBIA EL ROL ACTUAL DE UN EMPLEADO — PATCH api/Empleado/{clave}/rol
  cambiarRol(claveEmpleado: string, claveRol: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${claveEmpleado}/rol`, JSON.stringify(claveRol), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // BUSCA UN EMPLEADO POR SU CURP — GET api/Empleado/buscarPorCurp/{curp}
  // REGRESA EmpleadoConRol PARA OBTENER EL ROL ACTUAL DEL EMPLEADO
  buscarPorCurp(curp: string): Observable<EmpleadoConRol | null> {
    return this.http.get<EmpleadoConRol | null>(`${this.apiUrl}/buscarPorCurp/${curp}`);
  }
}
