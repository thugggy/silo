import { Component, OnInit, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { SiloService, Silo } from '../services/silo.services';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css'],
  standalone: true,
  imports: [CommonModule, MatTableModule, RouterModule, BaseChartDirective]
})
export class OverviewComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart: BaseChartDirective | undefined;

  displayedColumns: string[] = ['name', 'capacity', 'spaceAvailable', 'sugarAvailable'];
  silos: Silo[] = [];
  public isBrowser: boolean;

  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      { label: 'Füllstand in %', data: [], backgroundColor: 'rgba(75, 192, 192, 0.2)', borderColor: 'rgba(75, 192, 192, 1)', borderWidth: 1 }
    ]
  };
  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    scales: {
      x: {},
      y: { beginAtZero: true, max: 100 }
    }
  };
  public barChartType: ChartType = 'bar';

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private siloService: SiloService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.siloService.getSilos().subscribe((data: Silo[]) => {
        this.silos = data;
        console.log('Silos loaded:', this.silos);
        this.updateChartData();
      });
    }
  }

  updateChartData() {
    this.barChartData.labels = this.silos.map(s => s.name);
    this.barChartData.datasets[0].data = this.silos.map(s => {
      const fillLevel = ((s.capacity - s.spaceAvailable) / s.capacity) * 100;
      return fillLevel >= 0 ? fillLevel : 0;  // Ensures non-negative values
    });
    console.log('Chart data updated:', this.barChartData);

    if (this.chart) {
      this.chart.update();
    }
  }
}
