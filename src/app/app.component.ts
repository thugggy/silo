import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { SiloHistoryComponent } from './silo-history.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faLock, faUnlock } from '@fortawesome/free-solid-svg-icons';

interface Silo {
  id?: number;
  name: string;
  capacity: number;
  cubic_meters: number;
  holes?: Hole[];
  avgDistance?: number;
  spaceAvailable?: number;
  sugarAvailable?: number;
}

interface Hole {
  id?: number;
  name: string;
  distance: number;
  max?: boolean;
  min?: boolean;
  locked?: boolean;
  info?: string;
  silo_id?: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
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
export class AppComponent implements OnInit {
  title = 'silomanagement';
  silo: Silo = { name: '', capacity: 0, cubic_meters: 0, holes: [] };
  silos: Silo[] = [];
  holeColumns: string[] = ['holeName', 'distance', 'info', 'actions'];
  numberOfHoles: number = 0;
  page: number = 1;
  limit: number = 10;
  loading: boolean = false;

  constructor(private http: HttpClient, library: FaIconLibrary) {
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
      const holeName = i <= 3 ? `Loch A${i}` : `Loch I${i - 3}`;
      this.silo.holes.push({ name: holeName, distance: 0, locked: false, info: '' });
    }

    this.http.post<Silo>('http://localhost:3000/silos', this.silo)
      .subscribe(response => {
        console.log('Silo added', response);
        this.silos.push(response);
        this.silo = { name: '', capacity: 0, cubic_meters: 0, holes: [] };
        this.numberOfHoles = 0;
      }, error => {
        console.error('Error adding silo:', error);
      });
  }

  toggleLockHole(hole: Hole) {
    hole.locked = !hole.locked;
    this.saveHole(hole);
  }

  saveHole(hole: Hole) {
    if (hole.id && hole.silo_id) {
      this.http.put(`http://localhost:3000/silos/${hole.silo_id}/holes/${hole.id}/lock`, { locked: hole.locked, info: hole.info })
        .subscribe(response => {
          console.log('Hole lock status and info updated', response);
        }, error => {
          console.error('Error updating hole lock status and info:', error);
        });
    } else {
      console.error('Hole ID or Silo ID is missing');
    }
  }

  saveHoles(silo: Silo) {
    console.log('Saving holes:', silo.holes); // Debug-Ausgabe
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
    this.http.get<Silo[]>(`http://localhost:3000/silos?page=${this.page}&limit=${this.limit}`)
      .subscribe(data => {
        this.silos = [...this.silos, ...data];
        this.silos.forEach(silo => {
          if (silo.holes) {
            silo.holes.forEach(hole => {
              hole.silo_id = silo.id;
            });
          }
          this.calculateStatistics(silo);
        });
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

    const maxDistance = Math.max(...distances);
    const minDistance = Math.min(...distances);

    silo.holes.forEach(hole => {
      hole.max = hole.distance === maxDistance;
      hole.min = hole.distance === minDistance;
    });
  }

  onScroll(event: any) {
    const element = event.target;
    if (element.scrollHeight - element.scrollTop === element.clientHeight) {
      this.page++;
      this.getSilos();
    }
  }
}
