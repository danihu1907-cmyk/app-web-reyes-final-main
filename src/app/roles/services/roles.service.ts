import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Rol {
  claveRol: string;
  nombre: string;
  descripcion: string;
  activo: boolean;
  fecha_creacion: string;
}

@Injectable({
  providedIn: 'root',
})
export class RolesService {
  // 👇 URL base de la API de roles
  private apiUrl = 'http://localhost:5041/api/Roles';

  constructor(private http: HttpClient) {}

  // GET: api/Roles — obtiene todos los roles
  getRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(this.apiUrl);
  }

  // GET: api/Roles/{claveRol} — obtiene un rol por su clave
  getRolById(claveRol: string): Observable<Rol> {
    return this.http.get<Rol>(`${this.apiUrl}/${claveRol}`);
  }

  // POST: api/Roles — crea un nuevo rol
  // activo y fecha_creacion se inyectan desde el formulario internamente, no los llena el usuario
  createRol(rol: Omit<Rol, 'claveRol'>): Observable<any> {
    return this.http.post<any>(this.apiUrl, rol);
  }

  // PUT: api/Roles/{claveRol} — actualiza un rol existente
  updateRol(claveRol: string, rol: Omit<Rol, 'claveRol'>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${claveRol}`, rol);
  }

  // DELETE: api/Roles/{claveRol} — elimina un rol
  deleteRol(claveRol: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${claveRol}`);
  }
}
