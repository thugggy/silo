import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { SiloService, Silo } from '../services/silo.services';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css'],
  standalone: true,
  imports: [CommonModule, MatTableModule, RouterModule]
})
export class OverviewComponent implements OnInit {
  displayedColumns: string[] = ['name', 'capacity', 'spaceAvailable', 'sugarAvailable'];
  silos: Silo[] = [];

  constructor(private siloService: SiloService) { }

  ngOnInit(): void {
    this.siloService.getSilos().subscribe((data: Silo[]) => {
      this.silos = data;
    });
  }
}
