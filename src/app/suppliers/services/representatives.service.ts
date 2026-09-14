import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Representative {
  claveRepresentante?: string;
  claveProveedor: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string | null;
  telefono: string;
}

@Injectable({ providedIn: 'root' })
export class RepresentativesService {
  private apiUrl = 'http://localhost:5027/api/Representante';

  // REPRESENTANTES ESTÁTICOS POR AHORA — CUANDO LA API ESTÉ LISTA
  // SE REEMPLAZA POR: return this.http.post(this.apiUrl, dto);
  private representativesEstaticos: Representative[] = [];

  constructor(private http: HttpClient) {}

  createRepresentante(dto: Representative): Observable<any> {
    const nuevo: Representative = {
      ...dto,
      claveRepresentante: `REP-00${this.representativesEstaticos.length + 1}`,
    };
    this.representativesEstaticos.push(nuevo);
    return of(nuevo);
  }
}
