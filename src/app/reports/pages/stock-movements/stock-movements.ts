import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportToolbar } from '../../components/report-toolbar/report-toolbar';
import { ReportTable } from '../../components/report-table/report-table';
import { ReportsService } from '../../services/reports.service';
import { ExcelService } from '../../services/excel.service';
import { Movement } from '../../models/movement.interface';
import { Column } from '../../models/column.interface';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-stock-movements',
  standalone: true,
  imports: [
    CommonModule,
    ReportToolbar,
    ReportTable,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './stock-movements.html',
  styleUrl: './stock-movements.css',
})
export class StockMovementsPage implements OnInit {
  movimientosOriginal: Movement[] = [];
  movimientosFiltrados: Movement[] = [];

  columnas: Column[] = [
    { campo: 'tipo', titulo: 'Tipo de movimiento' },
    { campo: 'fecha', titulo: 'Fecha', tipo: 'fecha' },
    { campo: 'producto', titulo: 'ReportProduct' },
    { campo: 'cantidad', titulo: 'Cantidad', tipo: 'numero' },
    { campo: 'precio', titulo: 'Total', tipo: 'moneda' },
  ];

  opcionesOrden = [
    { valor: 'fecha-reciente', etiqueta: 'Fecha más reciente' },
    { valor: 'fecha-antigua', etiqueta: 'Fecha más antigua' },
    { valor: 'mayor-total', etiqueta: 'Mayor total' },
    { valor: 'menor-total', etiqueta: 'Menor total' },
  ];

  opcionesTipo = [
    { valor: 'todos', etiqueta: 'Todos' },
    { valor: 'entrada', etiqueta: 'Entradas' },
    { valor: 'salida', etiqueta: 'Salidas' },
  ];

  terminoBusqueda = '';
  criterioOrden = '';
  tipoFiltro = 'todos';

  constructor(
    private reportesService: ReportsService,
    private excelService: ExcelService,
    private sidebarService: SidebarService,
  ) {}

  // ESTADO DEL SIDEBAR TOMADO DIRECTAMENTE DEL SERVICE COMO SIGNAL
  get sidebarColapsado() {
    return this.sidebarService.colapsado();
  }

  ngOnInit(): void {
    this.movimientosOriginal = this.reportesService.getMovements();
    this.movimientosFiltrados = [...this.movimientosOriginal];
  }

  onSearch(termino: string): void {
    this.terminoBusqueda = termino;
    this.applyFilters();
  }

  onSort(criterio: string): void {
    this.criterioOrden = criterio;
    this.applyFilters();
  }

  onFilterType(tipo: string): void {
    this.tipoFiltro = tipo;
    this.applyFilters();
  }

  applyFilters(): void {
    let resultado = this.reportesService.searchInData(
      this.movimientosOriginal,
      this.terminoBusqueda,
    );
    resultado = this.reportesService.filterMovementsByType(resultado, this.tipoFiltro);
    this.movimientosFiltrados = resultado;
  }

  onDownload(): void {
    this.excelService.exportToExcel(this.movimientosFiltrados, 'stock-movements');
  }
}
