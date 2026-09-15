import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Column } from '../../models/column.interface';

@Component({
  selector: 'app-report-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-table.html',
  styleUrl: './report-table.css',
})
export class ReportTable {
  @Input() columnas: Column[] = [];
  @Input() datos: any[] = [];

  formatValue(valor: any, tipo?: string): string {
    if (valor === null || valor === undefined) return '—';

    switch (tipo) {
      case 'moneda':
        return new Intl.NumberFormat('es-MX', {
          style: 'currency',
          currency: 'MXN',
        }).format(valor);
      case 'numero':
        return `${valor} unidades`;
      case 'fecha':
        return valor;
      default:
        return String(valor);
    }
  }
}
