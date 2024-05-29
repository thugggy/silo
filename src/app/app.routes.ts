import { Routes } from '@angular/router';
import { OverviewComponent } from './overview/overview.component';
import { SiloManagementComponent } from './silo/silo-management.component';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', component: OverviewComponent },
  { path: 'silo-management', component: SiloManagementComponent },
  { path: '**', redirectTo: 'overview' } // Catch-all redirect to 'overview'
];
