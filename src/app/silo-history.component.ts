import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';

interface SiloHistory {
  date: string;
  capacity: number;
  space_available: number;
  sugar_available: number;
}

@Component({
  selector: 'app-silo-history',
  template: `
    <h2>Silo Historie</h2>
    <table mat-table [dataSource]="history" class="mat-elevation-z8">
      <ng-container matColumnDef="date">
        <th mat-header-cell *matHeaderCellDef> Datum </th>
        <td mat-cell *matCellDef="let element"> {{element.date | date:'short'}} </td>
      </ng-container>
      <ng-container matColumnDef="capacity">
        <th mat-header-cell *matHeaderCellDef> Kapazität </th>
        <td mat-cell *matCellDef="let element"> {{element.capacity}} </td>
      </ng-container>
      <ng-container matColumnDef="space_available">
        <th mat-header-cell *matHeaderCellDef> Platz vorhanden </th>
        <td mat-cell *matCellDef="let element"> {{element.space_available}} </td>
      </ng-container>
      <ng-container matColumnDef="sugar_available">
        <th mat-header-cell *matHeaderCellDef> Zucker vorhanden </th>
        <td mat-cell *matCellDef="let element"> {{element.sugar_available}} </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
    </table>
  `,
  standalone: true,
  imports: [CommonModule, MatTableModule],
  styleUrls: ['./silo-history.component.css']
})
export class SiloHistoryComponent implements OnInit, OnChanges {
  @Input() siloId: number;
  history: SiloHistory[] = [];
  displayedColumns: string[] = ['date', 'capacity', 'space_available', 'sugar_available'];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    if (this.siloId) {
      this.getSiloHistory();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['siloId'] && !changes['siloId'].isFirstChange()) {
      this.getSiloHistory();
    }
  }

  getSiloHistory() {
    console.log(`Fetching history for silo ID: ${this.siloId}`);
    this.http.get<SiloHistory[]>(`http://localhost:3000/silos/${this.siloId}/history`)
      .subscribe(data => {
        console.log('Silo history data:', data);
        this.history = data;
      }, (error: HttpErrorResponse) => {
        console.error('Error fetching silo history:', error.message);
        console.error('Status code:', error.status);
        console.error('Error details:', error.error);
      });
  }
}
