import { Component, OnInit, signal, computed } from '@angular/core'; // 👈 signal y computed reemplazan NgZone y ChangeDetectorRef — Angular detecta cambios automáticamente
import { CommonModule } from '@angular/common';
import { RolesToolbar } from '../../components/roles-toolbar/roles-toolbar';
import { RolesTable } from '../../components/roles-table/roles-table';
import { RolesForm } from '../../components/roles-form/roles-form';
import { Rol, RolesService } from '../../services/roles.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-roles-page',
  imports: [
    CommonModule,
    RolesToolbar,
    RolesTable,
    RolesForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './roles-page.html',
  styleUrl: './roles-page.css',
})
export class RolesPage implements OnInit {
  //  signals reemplazan las propiedades normales — Angular repinta la vista automáticamente cuando cambian
  roles = signal<Rol[]>([]);
  filteredRoles = signal<Rol[]>([]);
  showForm = signal(false);

  constructor(
    private rolesService: RolesService,
    private sidebarService: SidebarService,
  ) {} // 👈 ya no se necesita ChangeDetectorRef ni NgZone

  // ESTADO DEL SIDEBAR TOMADO DIRECTAMENTE DEL SERVICE COMO SIGNAL
  get sidebarColapsado() {
    return this.sidebarService.colapsado();
  }

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.rolesService.getRoles().subscribe({
      //  signal.set() notifica a Angular automáticamente — no se necesita ngZone.run() ni cdr.detectChanges()
      next: (data) => {
        this.roles.set([...data]);
        this.filteredRoles.set([...data]);
      },
      error: () => {
        this.roles.set([]);
        this.filteredRoles.set([]);
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) {
      this.filteredRoles.set([...this.roles()]);
      return;
    }
    const t = term.toLowerCase();
    this.filteredRoles.set(
      this.roles().filter(
        (r) =>
          r.nombre.toLowerCase().includes(t) ||
          r.descripcion.toLowerCase().includes(t) ||
          r.claveRol.toLowerCase().includes(t),
      ),
    );
  }

  openAddForm() {
    this.showForm.set(true);
  }

  saveRol(rol: Omit<Rol, 'claveRol'>) {
    this.rolesService.createRol(rol).subscribe({
      //  signal.set() es suficiente — Angular detecta el cambio y repinta sin necesidad de forzar nada
      next: () => {
        this.loadRoles();
        this.closeForm();
      },
      error: (err) => console.error('Error al crear rol:', err),
    });
  }

  closeForm() {
    this.showForm.set(false);
  }
}
