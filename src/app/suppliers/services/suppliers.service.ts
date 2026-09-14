import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Supplier {
  claveProveedor?: string;
  direccion: string;
  telefono: string;
  tipo_proveedor: 'EMPRESA' | 'INDEPENDIENTE';
  estado?: boolean;
  // Empresa
  razonSocial?: string | null;
  rfc?: string | null;
  // Independiente
  nombre?: string | null;
  apellidoPaterno?: string | null;
  apellidoMaterno?: string | null;
  tipoServicio?: string | null;
}

@Injectable({ providedIn: 'root' })
export class SuppliersService {
  private apiUrl = 'http://localhost:5027/api/Proveedor';

  // PROVEEDORES ESTÁTICOS POR AHORA — CUANDO LA API ESTÉ LISTA
  // SE REEMPLAZA POR: return this.http.get<Supplier[]>(`${this.apiUrl}/detalle`);
  private proveedoresEstaticos: Supplier[] = [
    {
      claveProveedor: 'PROV-001',
      direccion: 'Av. Insurgentes Sur 1234, CDMX',
      telefono: '5512345678',
      tipo_proveedor: 'EMPRESA',
      estado: true,
      razonSocial: 'Abarrotes del Centro SA de CV',
      rfc: 'ABC123456XYZ',
      nombre: null,
      apellidoPaterno: null,
      apellidoMaterno: null,
      tipoServicio: null,
    },
    {
      claveProveedor: 'PROV-002',
      direccion: 'Calle Juárez 45, Guadalajara',
      telefono: '3398765432',
      tipo_proveedor: 'EMPRESA',
      estado: true,
      razonSocial: 'Distribuidora Norteña SA de CV',
      rfc: 'DNO987654ABC',
      nombre: null,
      apellidoPaterno: null,
      apellidoMaterno: null,
      tipoServicio: null,
    },
    {
      claveProveedor: 'PROV-003',
      direccion: 'Blvd. Morelos 78, Monterrey',
      telefono: '8112223344',
      tipo_proveedor: 'INDEPENDIENTE',
      estado: true,
      razonSocial: null,
      rfc: null,
      nombre: 'Carlos',
      apellidoPaterno: 'Ramírez',
      apellidoMaterno: 'López',
      tipoServicio: 'Distribuidor local',
    },
    {
      claveProveedor: 'PROV-004',
      direccion: 'Col. Centro 12, Puebla',
      telefono: '2224455667',
      tipo_proveedor: 'INDEPENDIENTE',
      estado: false,
      razonSocial: null,
      rfc: null,
      nombre: 'María',
      apellidoPaterno: 'González',
      apellidoMaterno: null,
      tipoServicio: 'Proveedor de lácteos',
    },
  ];

  constructor(private http: HttpClient) {}

  getProveedores(): Observable<Supplier[]> {
    return of(this.proveedoresEstaticos);
  }

  createProveedor(dto: Supplier): Observable<any> {
    const nuevo: Supplier = {
      ...dto,
      claveProveedor: `PROV-00${this.proveedoresEstaticos.length + 1}`,
    };
    this.proveedoresEstaticos.push(nuevo);
    return of(nuevo);
  }

  updateProveedor(clave: string, dto: Supplier): Observable<any> {
    const index = this.proveedoresEstaticos.findIndex((p) => p.claveProveedor === clave);
    if (index !== -1) this.proveedoresEstaticos[index] = { ...dto, claveProveedor: clave };
    return of(dto);
  }

  deleteProveedor(clave: string): Observable<any> {
    this.proveedoresEstaticos = this.proveedoresEstaticos.filter((p) => p.claveProveedor !== clave);
    return of(null);
  }
}
