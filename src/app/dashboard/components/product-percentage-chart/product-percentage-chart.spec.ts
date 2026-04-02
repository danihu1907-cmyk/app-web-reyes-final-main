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
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import { CommonModule } from '@angular/common';

// Registrar módulos necesarios para doughnut
Chart.register(DoughnutController, ArcElement, Tooltip, Legend, Title);

@Component({
  selector: 'app-product-percentage-chart',
  standalone: true,
  templateUrl: './product-percentage-chart.component.html',
  styleUrls: ['./product-percentage-chart.component.css'],
  imports: [CommonModule],
})
export class ProductPercentageChartComponent implements AfterViewInit {
  @Input() data: { name: string; value: number }[] = [];
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  // 👇 Ramp azul oficial del sistema — de oscuro a claro
  public blueRamp: string[] = [
    '#0056BA', // azul más oscuro
    '#006BE8', // azul fuerte
    '#4299FF', // azul base (--color-barra-lateral)
    '#69AEFF', // azul medio claro
    '#8DC2FF', // azul más claro
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return; // 👈 evita ejecución en SSR

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) {
      console.error('No se pudo obtener el contexto 2D');
      return;
    }

    // 👇 Usa data recibida o valores por defecto
    const labels = this.data.length
      ? this.data.map((item) => item.name)
      : ['Arroz', 'Aceite', 'Azúcar', 'Harina', 'Otros'];

    const values = this.data.length ? this.data.map((item) => item.value) : [40, 25, 20, 15, 0];

    // 👇 Asigna colores del ramp azul según cuántos segmentos haya
    const colors = labels.map((_, i) => this.blueRamp[i % this.blueRamp.length]);

    // 👇 Tipado estricto como 'doughnut' → TS reconoce cutout y opciones específicas del tipo
    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            label: 'Porcentaje de Ventas',
            data: values,
            backgroundColor: colors,
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%', // 👈 TS lo acepta porque el config está tipado como 'doughnut'
        plugins: {
          legend: {
            display: false, // 👈 apaga la leyenda default fea de Chart.js
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`,
            },
          },
        },
      },
    };

    new Chart(ctx, config);
  }
}
