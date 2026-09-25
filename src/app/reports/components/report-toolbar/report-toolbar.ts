import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterOption } from '../../models/filter-option.interface';
import { RouterModule } from '@angular/router'; // ← agrega esto

@Component({
  selector: 'app-report-toolbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './report-toolbar.html',
  styleUrl: './report-toolbar.css',
})
export class ReportToolbar {
  // ── Inputs ──
  @Input() opcionesOrden: FilterOption[] = [];
  @Input() opcionesTipo: FilterOption[] = []; // solo stock-movements
  @Input() mostrarTipo = false;
  @Input() mostrarDescargar = true;

  // ── Outputs ──
  @Output() buscar = new EventEmitter<string>();
  @Output() ordenar = new EventEmitter<string>();
  @Output() filtrarTipo = new EventEmitter<string>();
  @Output() descargar = new EventEmitter<void>();

  dropdownOrdenAbierto = false;
  dropdownTipoAbierto = false;
  criterioOrdenActivo = '';
  tipoActivo = '';

  onSearch(termino: string): void {
    this.buscar.emit(termino);
  }

  onSort(valor: string, etiqueta: string): void {
    this.criterioOrdenActivo = etiqueta;
    this.dropdownOrdenAbierto = false;
    this.ordenar.emit(valor);
  }

  onFilterType(valor: string, etiqueta: string): void {
    this.tipoActivo = etiqueta;
    this.dropdownTipoAbierto = false;
    this.filtrarTipo.emit(valor);
  }

  onDownload(): void {
    this.descargar.emit();
  }

  toggleSort(): void {
    this.dropdownOrdenAbierto = !this.dropdownOrdenAbierto;
    this.dropdownTipoAbierto = false;
  }

  toggleType(): void {
    this.dropdownTipoAbierto = !this.dropdownTipoAbierto;
    this.dropdownOrdenAbierto = false;
  }
}
