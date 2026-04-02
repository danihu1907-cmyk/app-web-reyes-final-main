import {
  Component,
  Input,
  AfterViewInit,
  ElementRef,
  ViewChild,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  Chart,
  ChartConfiguration,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Registrar solo lo necesario para barras
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

@Component({
  selector: 'app-sales-chart',
  standalone: true,
  templateUrl: './sales-chart.component.html',
  styleUrls: ['./sales-chart.component.css'],
})
export class SalesChartComponent implements AfterViewInit {
  @Input() data: { day: string; value: number }[] = [];
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return; // 👈 evita ejecución en SSR

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // 👇 alterna azul oscuro y azul claro de la paleta oficial
    const colors = this.data.map((_, i) => (i % 2 === 0 ? '#8DC2FF' : '#006BE8'));

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: this.data.map((item) => item.day),
        datasets: [
          {
            label: 'Ventas Diarias',
            data: this.data.map((item) => item.value),
            backgroundColor: colors, // 👈 alterna azul claro y azul fuerte
            barThickness: 13, // 👈 barras más delgadas
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: {
              display: false, // 👈 oculta cuadrícula vertical
              color: 'rgba(0,0,0,0.3)',
              lineWidth: 0.3,
            },
          },
          y: {
            beginAtZero: true,
          },
        },
        plugins: {
          legend: {
            display: false,
            labels: {
              boxWidth: 0, // 👈 oculta el cuadrito de color
              color: '#000', // 👈 texto de la leyenda en negro
            },
          },
        },
      },
    };

    new Chart(ctx, config);
  }
}
