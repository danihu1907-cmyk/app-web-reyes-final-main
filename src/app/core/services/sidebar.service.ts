import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  // ESTADO DEL SIDEBAR: FALSE = EXPANDIDO, TRUE = COLAPSADO
  colapsado = signal(false);

  toggleSidebar() {
    this.colapsado.set(!this.colapsado());
  }

  isColapsado(): boolean {
    return this.colapsado();
  }
}
