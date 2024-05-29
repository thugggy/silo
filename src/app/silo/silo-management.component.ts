import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { SiloHistoryComponent } from '../silo-history.component';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faLock, faUnlock } from '@fortawesome/free-solid-svg-icons';
import { SiloService, Silo, Hole } from '../services/silo.services';

@Component({
  selector: 'app-silo-management',
  templateUrl: './silo-management.component.html',
  styleUrls: ['./silo-management.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatExpansionModule,
    FontAwesomeModule,
    SiloHistoryComponent
  ]
})
export class SiloManagementComponent implements OnInit {
  silo: Silo = { name: '', capacity: 0, cubic_meters: 0, holes: [] };
  silos: Silo[] = [];
  totalSilos: number = 0;
  holeColumns: string[] = ['holeName', 'distance', 'info', 'actions'];
  numberOfHoles: number = 0;
  page: number = 1;
  limit: number = 10;
  loading: boolean = false;

  constructor(private http: HttpClient, library: FaIconLibrary, private siloService: SiloService) {
    library.addIcons(faLock, faUnlock);
  }

  ngOnInit() {
    this.getSilos();
  }

  addSilo() {
    if (!this.silo.cubic_meters) {
      console.error('Cubic meters value is missing.');
      return;
    }

    this.silo.holes = [];
    for (let i = 1; i <= this.numberOfHoles; i++) {
      const holeName = `Loch ${i}`;
      this.silo.holes.push({ name: holeName, distance: 0, locked: false, info: '' });
    }

    this.http.post<Silo>('http://localhost:3000/silos', this.silo)
      .subscribe(response => {
        console.log('Silo added', response);
        this.silos.push(response);
        this.silo = { name: '', capacity: 0, cubic_meters: 0, holes: [] };
        this.numberOfHoles = 0;
        this.getSilos(); // Refresh the list after adding a silo
      }, error => {
        console.error('Error adding silo:', error);
      });
  }

  toggleLockHole(hole: Hole) {
    console.log('Toggling lock status for hole:', hole);
    hole.locked = !hole.locked;

    // Save the lock status immediately
    if (hole.id && hole.silo_id) {
      this.http.put(`http://localhost:3000/silos/${hole.silo_id}/holes/${hole.id}/lock`, { locked: hole.locked, info: hole.info })
        .subscribe(response => {
          console.log('Hole lock status updated', response);
        }, error => {
          console.error('Error updating hole lock status:', error);
        });
    } else {
      console.error('Hole ID or Silo ID is missing');
    }
  }

  saveHoles(silo: Silo) {
    console.log('Saving holes:', silo.holes);
    this.http.put(`http://localhost:3000/silos/${silo.id}/holes`, { holes: silo.holes })
      .subscribe(response => {
        console.log('Holes saved and history recorded', response);
        this.calculateStatistics(silo);
      }, error => {
        console.error('Error saving holes:', error);
      });
  }

  getSilos() {
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.siloService.getSilos().subscribe(data => {
      this.silos = data;
      console.log(this.silos);
      this.loading = false;
    }, error => {
      console.error('Error fetching silos:', error);
      this.loading = false;
    });
  }

  deleteSilo(id: number) {
    this.http.delete(`http://localhost:3000/silos/${id}`)
      .subscribe(response => {
        console.log('Silo deleted', response);
        this.silos = this.silos.filter(s => s.id !== id);
        this.getSilos(); // Refresh the list after deleting a silo
      }, error => {
        console.error('Error deleting silo:', error);
      });
  }

  calculateStatistics(silo: Silo) {
    if (!silo.holes || silo.holes.length === 0) {
      return;
    }

    const distances = silo.holes.map(hole => hole.distance);
    const total = distances.reduce((acc, curr) => acc + curr, 0);
    const avg = total / distances.length;

    silo.avgDistance = avg;
    silo.spaceAvailable = silo.cubic_meters * avg;
    silo.sugarAvailable = silo.capacity - silo.spaceAvailable;
  }

  onScroll(event: any) {
    const element = event.target;
    if (element.scrollHeight - element.scrollTop === element.clientHeight && !this.loading && this.silos.length < this.totalSilos) {
      this.page++;
      this.getSilos();
    }
  }
}
