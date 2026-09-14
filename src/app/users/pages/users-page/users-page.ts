import { Component, OnInit, signal } from '@angular/core'; // SIGNAL REEMPLAZA CHANGEDETECTORREF Y SUBSCRIPTION
import { CommonModule } from '@angular/common';
import { UsersToolbar } from '../../components/users-toolbar/users-toolbar';
import { UsersTable } from '../../components/users-table/users-table';
import { UserForm } from '../../components/user-form/user-form';
import { User, UsersService } from '../../services/users.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-users-page',
  imports: [
    CommonModule,
    UsersToolbar,
    UsersTable,
    UserForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  // SIGNALS REEMPLAZAN PROPIEDADES NORMALES - ANGULAR DETECTA CAMBIOS AUTOMATICAMENTE
  users = signal<User[]>([]);
  filteredUsers = signal<User[]>([]);
  selectedUser = signal<User>(this.getEmpty());
  formMode = signal<'create' | 'edit'>('create');
  showForm = signal(false);

  showDeleteModal = signal(false);
  userToDelete = signal<User | null>(null);

  constructor(
    private usersService: UsersService,
    private sidebarService: SidebarService,
  ) {}

  // ESTADO DEL SIDEBAR TOMADO DIRECTAMENTE DEL SERVICE COMO SIGNAL
  get sidebarColapsado() {
    return this.sidebarService.colapsado();
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.usersService.getUsuarios().subscribe({
      // SIGNAL.SET() NOTIFICA A ANGULAR AUTOMATICAMENTE SIN NECESITAR CHANGEDETECTORREF
      next: (data) => {
        this.users.set(data);
        this.filteredUsers.set([...data]);
      },
      error: () => {
        this.users.set([]);
        this.filteredUsers.set([]);
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) {
      this.filteredUsers.set([...this.users()]);
      return;
    }
    const t = term.toLowerCase();
    this.filteredUsers.set(
      this.users().filter(
        (u) =>
          u.nombre.toLowerCase().includes(t) ||
          u.apellidoPaterno.toLowerCase().includes(t) ||
          u.correo.toLowerCase().includes(t) ||
          u.rol.toLowerCase().includes(t),
      ),
    );
  }

  openAddForm() {
    this.formMode.set('create');
    this.selectedUser.set(this.getEmpty());
    this.showForm.set(true);
  }

  openEditForm(user: User) {
    this.formMode.set('edit');
    this.selectedUser.set({ ...user, contrasena: '' });
    this.showForm.set(true);
  }

  saveUser(user: User) {
    if (this.formMode() === 'create') {
      this.usersService.createUsuario(user).subscribe({
        next: () => {
          this.loadUsers();
          this.closeForm();
        },
        error: (err) => console.error('Error al crear usuario:', err),
      });
    } else {
      if (user.usuarioid) {
        this.usersService.updateUsuario(user.usuarioid, user).subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
          },
          error: (err) => console.error('Error al actualizar usuario:', err),
        });
      }
    }
  }

  deleteUser(user: User) {
    this.userToDelete.set(user);
    this.showDeleteModal.set(true);
  }

  confirmDelete() {
    if (this.userToDelete()?.usuarioid) {
      this.usersService.deleteUsuario(this.userToDelete()!.usuarioid!).subscribe({
        next: () => {
          this.loadUsers();
          this.showDeleteModal.set(false);
          this.userToDelete.set(null);
        },
        error: (err) => console.error('Error al eliminar usuario:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal.set(false);
    this.userToDelete.set(null);
  }

  closeForm() {
    this.showForm.set(false);
    this.selectedUser.set(this.getEmpty());
  }

  private getEmpty(): User {
    return {
      nombre: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      telefono: '',
      correo: '',
      contrasena: '',
      rol: '',
    };
  }
}
