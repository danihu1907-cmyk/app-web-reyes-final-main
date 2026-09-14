import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Rol } from '../../services/roles.service';

@Component({
  selector: 'app-roles-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './roles-table.html',
  styleUrl: './roles-table.css',
})
export class RolesTable {
  @Input() roles: Rol[] = [];
}
