import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuppliersToolbar } from '../../components/suppliers-toolbar/suppliers-toolbar';
import { SuppliersForm } from '../../components/suppliers-form/suppliers-form';
import { SuppliersTable } from '../../components/suppliers-table/suppliers-table';
import { RepresentativesForm } from '../../components/representatives-form/representatives-form';
import { Supplier, SuppliersService } from '../../services/suppliers.service';
import { Representative, RepresentativesService } from '../../services/representatives.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-suppliers-pages',
  standalone: true,
  imports: [
    CommonModule,
    SuppliersToolbar,
    SuppliersTable,
    SuppliersForm,
    RepresentativesForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './suppliers-pages.html',
  styleUrl: './suppliers-pages.css',
})
export class SuppliersPages implements OnInit, OnDestroy {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  selectedSupplier: Supplier = this.getEmpty();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  showDeleteModal = false;
  supplierToDelete: Supplier | null = null;

  // Estado del form de representante
  showRepresentativeForm = false;
  selectedSupplierForRep: Supplier | null = null;

  private refreshInterval: any;

  constructor(
    private suppliersService: SuppliersService,
    private representativesService: RepresentativesService,
    private sidebarService: SidebarService,
  ) {}

  // ESTADO DEL SIDEBAR TOMADO DIRECTAMENTE DEL SERVICE COMO SIGNAL
  get sidebarColapsado() {
    return this.sidebarService.colapsado();
  }

  ngOnInit() {
    this.loadSuppliers();

    // Recarga automática cada 30 segundos
    this.refreshInterval = setInterval(() => {
      this.loadSuppliers();
    }, 3000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadSuppliers() {
    this.suppliersService.getProveedores().subscribe({
      next: (data) => {
        this.suppliers = data;
        this.filteredSuppliers = [...data];
      },
      error: () => {
        this.suppliers = [];
        this.filteredSuppliers = [];
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) {
      this.filteredSuppliers = [...this.suppliers];
      return;
    }
    const t = term.toLowerCase();
    this.filteredSuppliers = this.suppliers.filter(
      (s) =>
        s.claveProveedor?.toLowerCase().includes(t) ||
        s.razonSocial?.toLowerCase().includes(t) ||
        s.nombre?.toLowerCase().includes(t) ||
        s.apellidoPaterno?.toLowerCase().includes(t) ||
        s.telefono?.includes(t) ||
        s.rfc?.toLowerCase().includes(t),
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedSupplier = this.getEmpty();
    this.showForm = true;
  }

  openEditForm(supplier: Supplier) {
    this.formMode = 'edit';
    this.selectedSupplier = { ...supplier };
    this.showForm = true;
  }

  saveSupplier(supplier: Supplier) {
    if (this.formMode === 'create') {
      this.suppliersService.createProveedor(supplier).subscribe({
        next: () => {
          this.loadSuppliers();
          this.closeForm();
        },
        error: (err) => console.error('Error al crear:', err),
      });
    } else {
      if (supplier.claveProveedor) {
        this.suppliersService.updateProveedor(supplier.claveProveedor, supplier).subscribe({
          next: () => {
            this.loadSuppliers();
            this.closeForm();
          },
          error: (err) => console.error('Error al actualizar:', err),
        });
      }
    }
  }

  deleteSupplier(supplier: Supplier) {
    this.supplierToDelete = supplier;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.supplierToDelete?.claveProveedor) {
      this.suppliersService.deleteProveedor(this.supplierToDelete.claveProveedor).subscribe({
        next: () => {
          this.loadSuppliers();
          this.showDeleteModal = false;
          this.supplierToDelete = null;
        },
        error: (err) => console.error('Error al eliminar:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.supplierToDelete = null;
  }

  closeForm() {
    this.showForm = false;
    this.selectedSupplier = this.getEmpty();
  }

  // Abre el formulario de representante con el proveedor seleccionado
  openRepresentativeForm(supplier: Supplier) {
    this.selectedSupplierForRep = supplier;
    this.showRepresentativeForm = true;
  }

  // Guarda el representante y cierra el form
  saveRepresentative(rep: Representative) {
    this.representativesService.createRepresentante(rep).subscribe({
      next: () => {
        this.showRepresentativeForm = false;
        this.selectedSupplierForRep = null;
      },
      error: (err) => console.error('Error al crear representante:', err),
    });
  }

  closeRepresentativeForm() {
    this.showRepresentativeForm = false;
    this.selectedSupplierForRep = null;
  }

  private getEmpty(): Supplier {
    return {
      direccion: '',
      telefono: '',
      tipo_proveedor: 'EMPRESA',
      estado: true,
      razonSocial: null,
      rfc: null,
      nombre: null,
      apellidoPaterno: null,
      apellidoMaterno: null,
      tipoServicio: null,
    };
  }
}
