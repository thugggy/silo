import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Silo {
  id?: number;
  name: string;
  capacity: number;
  cubic_meters: number;
  avgDistance?: number;
  spaceAvailable?: number;
  sugarAvailable?: number;
  holes?: Hole[];
}

export interface Hole {
  id?: number;
  name: string;
  distance: number;
  locked?: boolean;
  info?: string;
  silo_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class SiloService {
  private apiUrl = 'http://localhost:3000/silos';

  constructor(private http: HttpClient) { }

  getSilos(): Observable<Silo[]> {
    return this.http.get<Silo[]>(this.apiUrl).pipe(
      map(silos => silos.map(silo => {
        this.calculateStatistics(silo);
        return silo;
      }))
    );
  }

  private calculateStatistics(silo: Silo) {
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
}
