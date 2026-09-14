import { Component, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common'; // PARA *ngFor
import { RouterModule } from '@angular/router'; // PARA routerLink
import { SidebarService } from '../../services/sidebar.service';

@Component({
  selector: 'app-navbar',
  standalone: true, // <- LO MARCAS STANDALONE
  imports: [CommonModule, RouterModule], // <- DIRECTIVAS QUE USAS
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  // ESTADO DEL GRUPO PEDIDOS (ABIERTO/CERRADO)
  pedidosAbierto = false;

  // ESTADO DEL SIDEBAR TOMADO DEL SERVICE COMO SIGNAL
  get colapsado() {
    return this.sidebarService.colapsado();
  }

  constructor(private sidebarService: SidebarService) {
    // CIERRA PEDIDOS AUTOMATICAMENTE CUANDO EL SIDEBAR SE COLAPSA
    effect(() => {
      if (this.sidebarService.colapsado()) {
        this.pedidosAbierto = false;
      }
    });
  }

  menuItems = [
    { path: '/dashboard', icon: 'bx bx-home', label: 'Dashboard' },
    { path: '/nueva-venta', icon: 'bx bx-cart-add', label: 'Nueva venta' },
    { path: '/ventas', icon: 'bx bx-cart', label: 'Ventas' },
    { path: '/productos', icon: 'bx bx-box', label: 'Productos' },
    { path: '/proveedores', icon: 'bx bx-user', label: 'Proveedores' },
    { path: '/empleados', icon: 'bx bx-user', label: 'Empleados' },
    { path: '/roles', icon: 'bx bx-shield', label: 'Roles' },
    { path: '/reportes2/stock', icon: 'bx bx-package', label: 'Reportes' },
    { path: '/usuarios', icon: 'bx bx-group', label: 'Usuarios' },
  ];

  // SUBITEMS DEL GRUPO PEDIDOS
  pedidosSubItems = [
    { path: '/entregas', icon: 'bx bx-package', label: 'Entregas' },
    { path: '/compras', icon: 'bx bx-purchase-tag', label: 'Compras' },
  ];

  togglePedidos() {
    this.pedidosAbierto = !this.pedidosAbierto;
  }

  // ALTERNA ENTRE EXPANDIDO Y COLAPSADO USANDO EL SERVICE
  toggleColapso() {
    this.sidebarService.toggleSidebar();
  }
}
