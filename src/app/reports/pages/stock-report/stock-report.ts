import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportToolbar } from '../../components/report-toolbar/report-toolbar';
import { ReportTable } from '../../components/report-table/report-table';
import { ReportsService } from '../../services/reports.service';
import { ExcelService } from '../../services/excel.service';
import { Stock } from '../../models/stock.interface';
import { Column } from '../../models/column.interface';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-stock-report',
  standalone: true,
  imports: [
    CommonModule,
    ReportToolbar,
    ReportTable,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './stock-report.html',
  styleUrl: './stock-report.css',
})
export class StockReportPage implements OnInit {
  stockOriginal: Stock[] = [];
  stockFiltrado: Stock[] = [];

  columnas: Column[] = [
    { campo: 'producto', titulo: 'ReportProduct' },
    { campo: 'stockActual', titulo: 'Stock Actual', tipo: 'numero' },
    { campo: 'ventas', titulo: 'Ventas', tipo: 'numero' },
    { campo: 'valorTotal', titulo: 'Valor Total', tipo: 'moneda' },
    { campo: 'nivelDeRotacion', titulo: 'Nivel de Rotación' },
  ];

  opcionesOrden = [
    { valor: 'a-z', etiqueta: 'Nombre A-Z' },
    { valor: 'z-a', etiqueta: 'Nombre Z-A' },
    { valor: 'mayor-valor', etiqueta: 'Mayor valor total' },
    { valor: 'menor-valor', etiqueta: 'Menor valor total' },
    { valor: 'mayor-stock', etiqueta: 'Mayor stock' },
    { valor: 'menor-stock', etiqueta: 'Menor stock' },
    { valor: 'mayor-rotacion', etiqueta: 'Mayor rotación' },
    { valor: 'menor-rotacion', etiqueta: 'Menor rotación' },
  ];

  terminoBusqueda = '';
  criterioOrden = '';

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
    this.stockOriginal = this.reportesService.getStock();
    this.stockFiltrado = [...this.stockOriginal];
  }

  onSearch(termino: string): void {
    this.terminoBusqueda = termino;
    this.applyFilters();
  }

  onSort(criterio: string): void {
    this.criterioOrden = criterio;
    this.applyFilters();
  }

  applyFilters(): void {
    let resultado = this.reportesService.searchInData(this.stockOriginal, this.terminoBusqueda);
    if (this.criterioOrden) {
      resultado = this.reportesService.sortStock(resultado, this.criterioOrden);
    }
    this.stockFiltrado = resultado;
  }

  onDownload(): void {
    this.excelService.exportToExcel(this.stockFiltrado, 'stock-report');
  }
}
