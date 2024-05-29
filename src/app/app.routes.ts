import { Routes } from '@angular/router';
import { OverviewComponent } from './overview/overview.component';

export const routes: Routes = [
  { path: '', component: OverviewComponent }, // OverviewComponent as default route
  { path: 'overview', component: OverviewComponent },
  { path: '**', redirectTo: 'overview' } // Catch-all redirect to 'overview'
];
