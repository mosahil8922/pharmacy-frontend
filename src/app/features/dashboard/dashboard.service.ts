import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { dashboardOverview } from './dashboard.mock';
import { DashboardOverview } from './dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  // Swap this body for an HttpClient call when the pharmacy API exists.
  getOverview(): Observable<DashboardOverview> {
    return of(dashboardOverview);
  }
}
