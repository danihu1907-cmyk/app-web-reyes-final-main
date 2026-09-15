import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportToolbar } from '../../components/report-toolbar/report-toolbar';
import { ReportTable } from '../../components/report-table/report-table';
import { ReportsService } from '../../services/reports.service';
import { ExcelService } from '../../services/excel.service';
import { ReportProduct } from '../../models/report-product.interface';
import { Column } from '../../models/column.interface';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-inventory-profits',
  standalone: true,
  imports: [
    CommonModule,
    ReportToolbar,
    ReportTable,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './inventory-profits.html',
  styleUrl: './inventory-profits.css',
})
export class InventoryProfitsPage implements OnInit {
  productosOriginal: ReportProduct[] = [];
  productosFiltrados: ReportProduct[] = [];

  columnas: Column[] = [
    { campo: 'nombre', titulo: 'ReportProduct' },
    { campo: 'stock', titulo: 'Stock Actual', tipo: 'numero' },
    { campo: 'valorTotal', titulo: 'Valor Total', tipo: 'moneda' },
    { campo: 'costoTotal', titulo: 'Costo Total', tipo: 'moneda' },
    { campo: 'gananciaTotal', titulo: 'Ganancia Total', tipo: 'moneda' },
  ];

  opcionesOrden = [
    { valor: 'mayor-ganancia', etiqueta: 'Mayor ganancia' },
    { valor: 'menor-ganancia', etiqueta: 'Menor ganancia' },
    { valor: 'mayor-valor-total', etiqueta: 'Mayor valor total' },
    { valor: 'menor-valor-total', etiqueta: 'Menor valor total' },
    { valor: 'mayor-costo-total', etiqueta: 'Mayor costo total' },
    { valor: 'menor-costo-total', etiqueta: 'Menor costo total' },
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
    this.productosOriginal = this.reportesService.getProducts();
    this.productosFiltrados = [...this.productosOriginal];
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
    let resultado = this.reportesService.searchInData(
      this.productosOriginal,
      this.terminoBusqueda,
    );
    if (this.criterioOrden) {
      resultado = this.reportesService.sortProducts(resultado, this.criterioOrden);
    }
    this.productosFiltrados = resultado;
  }

  onDownload(): void {
    this.excelService.exportToExcel(this.productosFiltrados, 'inventory-profits');
  }
}
