import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-roles-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './roles-toolbar.html',
  styleUrl: './roles-toolbar.css',
})
export class RolesToolbar {
  @Output() search = new EventEmitter<string>();
  @Output() add = new EventEmitter<void>();

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.search.emit(value);
  }

  onAdd() {
    this.add.emit();
  }
}
