import { Routes } from '@angular/router';
import { DashboardPageComponent } from './dashboard/pages/dashboard-page/dashboard-page.component';
import { LoginPage } from './login/pages/login-page/login-page';
import { UsersPage } from './users/pages/users-page/users-page';
import { EmployeesPage } from './employees/pages/employees-page/employees-page';
import { ProductsPage } from './products/pages/products-page/products-page';
import { NewSalePage } from './new-sale/pages/new-sale-page/new-sale-page';
import { TicketPage } from './ticket/pages/ticket-page/ticket-page';
import { SalesPage } from './sales/pages/sales-page/sales-page';
import { SuppliersPage } from './suppliers/pages/suppliers-page/suppliers-page';
import { StockReportPage } from './reports/pages/stock-report/stock-report';
import { StockMovementsPage } from './reports/pages/stock-movements/stock-movements';
import { InventoryProfitsPage } from './reports/pages/inventory-profits/inventory-profits';
import { PurchasesPage } from './purchases/pages/purchases-page/purchases-page';
import { ProfilePage } from './profile/pages/profile-page/profile-page';
import { SettingsPage } from './settings/pages/settings-page/settings-page';
import { DeliveriesPage } from './deliveries/pages/deliveries-page/deliveries-page';
import { OrdersPage } from './orders/pages/orders-page/orders-page';
import { RolesPage } from './roles/pages/roles-page/roles-page';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  { path: 'dashboard', component: DashboardPageComponent },
  { path: 'usuarios', component: UsersPage },
  { path: 'empleados', component: EmployeesPage },
  { path: 'productos', component: ProductsPage },
  { path: 'nueva-venta', component: NewSalePage },
  { path: 'ticket', component: TicketPage },
  { path: 'ventas', component: SalesPage },
  { path: 'proveedores', component: SuppliersPage },
  { path: 'perfil', component: ProfilePage },
  { path: 'configuracion', component: SettingsPage },
  { path: 'roles', component: RolesPage },

  // RUTAS DE REPORTES
  { path: 'reports/stock', component: StockReportPage },
  { path: 'reports/stock-movements', component: StockMovementsPage },
  { path: 'reports/inventario', component: InventoryProfitsPage },

  // REDIRECCIÓN POR DEFECTO A STOCK
  { path: 'reportes', redirectTo: 'reports/stock', pathMatch: 'full' },

  { path: 'compras', component: PurchasesPage },
  { path: 'entregas', component: DeliveriesPage },
  { path: 'pedidos', component: OrdersPage },
];
