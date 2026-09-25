import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { MeasurementUnit } from '../models/measurement-unit.interface';
import { SaleUnit } from '../models/sale-unit.interface';
import { PurchaseUnit } from '../models/purchase-unit.interface';
import { Category } from '../models/category.interface';
import { Tax } from '../models/tax.interface';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private apiUrl = 'http://localhost:3000/api'; // TODO: cambiar por tu URL real

  constructor(private http: HttpClient) {}

  // ── Unidades de medida ──────────────────────────────────────
  getUnidadesMedida(): Observable<MeasurementUnit[]> {
    // TODO: return this.http.get<MeasurementUnit[]>(`${this.apiUrl}/unidades-medida`);
    return of([
      {
        idUnidadMedida: 1,
        nombre: 'Kilogramo',
        abreviatura: 'kg',
        tipoStock: 'Peso',
        estado: true,
      },
      { idUnidadMedida: 2, nombre: 'Litro', abreviatura: 'L', tipoStock: 'Volumen', estado: true },
      { idUnidadMedida: 3, nombre: 'Pieza', abreviatura: 'pza', tipoStock: 'Unidad', estado: true },
    ]);
  }

  createUnidadMedida(data: Partial<MeasurementUnit>): Observable<MeasurementUnit> {
    // TODO: return this.http.post<MeasurementUnit>(`${this.apiUrl}/unidades-medida`, data);
    return of({ idUnidadMedida: Date.now(), estado: true, ...data } as MeasurementUnit);
  }

  updateUnidadMedida(id: number, data: Partial<MeasurementUnit>): Observable<MeasurementUnit> {
    // TODO: return this.http.put<MeasurementUnit>(`${this.apiUrl}/unidades-medida/${id}`, data);
    return of(data as MeasurementUnit);
  }

  deleteUnidadMedida(id: number): Observable<void> {
    // TODO: return this.http.delete<void>(`${this.apiUrl}/unidades-medida/${id}`);
    return of(void 0);
  }

  // ── Unidades de venta ───────────────────────────────────────
  getUnidadesVenta(): Observable<SaleUnit[]> {
    // TODO: return this.http.get<SaleUnit[]>(`${this.apiUrl}/unidades-venta`);
    return of([
      { idUnidadVenta: 1, nombre: 'Pieza', abreviatura: 'pza', tipoValor: 'Unidad', estado: true },
      { idUnidadVenta: 2, nombre: 'Caja', abreviatura: 'cja', tipoValor: 'Paquete', estado: true },
      {
        idUnidadVenta: 3,
        nombre: 'Paquete',
        abreviatura: 'pqt',
        tipoValor: 'Paquete',
        estado: true,
      },
    ]);
  }

  createUnidadVenta(data: Partial<SaleUnit>): Observable<SaleUnit> {
    // TODO: return this.http.post<SaleUnit>(`${this.apiUrl}/unidades-venta`, data);
    return of({ idUnidadVenta: Date.now(), estado: true, ...data } as SaleUnit);
  }

  updateUnidadVenta(id: number, data: Partial<SaleUnit>): Observable<SaleUnit> {
    // TODO: return this.http.put<SaleUnit>(`${this.apiUrl}/unidades-venta/${id}`, data);
    return of(data as SaleUnit);
  }

  deleteUnidadVenta(id: number): Observable<void> {
    // TODO: return this.http.delete<void>(`${this.apiUrl}/unidades-venta/${id}`);
    return of(void 0);
  }

  // ── Unidades de compra ──────────────────────────────────────
  getUnidadesCompra(): Observable<PurchaseUnit[]> {
    // TODO: return this.http.get<PurchaseUnit[]>(`${this.apiUrl}/unidades-compra`);
    return of([
      { idUnidadCompra: 1, nombre: 'Caja', abreviatura: 'cja', tipoStock: 'Paquete', estado: true },
      { idUnidadCompra: 2, nombre: 'Costal', abreviatura: 'cos', tipoStock: 'Peso', estado: true },
      { idUnidadCompra: 3, nombre: 'Pieza', abreviatura: 'pza', tipoStock: 'Unidad', estado: true },
    ]);
  }

  createUnidadCompra(data: Partial<PurchaseUnit>): Observable<PurchaseUnit> {
    // TODO: return this.http.post<PurchaseUnit>(`${this.apiUrl}/unidades-compra`, data);
    return of({ idUnidadCompra: Date.now(), estado: true, ...data } as PurchaseUnit);
  }

  updateUnidadCompra(id: number, data: Partial<PurchaseUnit>): Observable<PurchaseUnit> {
    // TODO: return this.http.put<PurchaseUnit>(`${this.apiUrl}/unidades-compra/${id}`, data);
    return of(data as PurchaseUnit);
  }

  deleteUnidadCompra(id: number): Observable<void> {
    // TODO: return this.http.delete<void>(`${this.apiUrl}/unidades-compra/${id}`);
    return of(void 0);
  }

  // ── Categorías ──────────────────────────────────────────────
  getCategorias(): Observable<Category[]> {
    // TODO: return this.http.get<Category[]>(`${this.apiUrl}/categorias`);
    return of([
      { idCategoria: 1, nombre: 'Abarrotes', descripcion: 'Productos de despensa en general' },
      { idCategoria: 2, nombre: 'Bebidas', descripcion: 'Refrescos, aguas y jugos' },
      { idCategoria: 3, nombre: 'Limpieza', descripcion: 'Productos de limpieza del hogar' },
    ]);
  }

  createCategoria(data: Partial<Category>): Observable<Category> {
    // TODO: return this.http.post<Category>(`${this.apiUrl}/categorias`, data);
    return of({ idCategoria: Date.now(), ...data } as Category);
  }

  updateCategoria(id: number, data: Partial<Category>): Observable<Category> {
    // TODO: return this.http.put<Category>(`${this.apiUrl}/categorias/${id}`, data);
    return of(data as Category);
  }

  deleteCategoria(id: number): Observable<void> {
    // TODO: return this.http.delete<void>(`${this.apiUrl}/categorias/${id}`);
    return of(void 0);
  }

  // ── Impuestos ───────────────────────────────────────────────
  getImpuesto(): Observable<Tax> {
    // TODO: return this.http.get<Tax>(`${this.apiUrl}/impuestos`);
    return of({ porcentaje: 16 });
  }

  updateImpuesto(data: Tax): Observable<Tax> {
    // TODO: return this.http.put<Tax>(`${this.apiUrl}/impuestos`, data);
    return of(data);
  }
}
