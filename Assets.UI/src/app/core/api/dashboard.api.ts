import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, DashboardSummaryDto } from '../models';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/dashboard`;

  // #endregion

  // #region Public Methods

  getSummary(): Observable<DashboardSummaryDto> {
    return this.http
      .get<ApiResponse<DashboardSummaryDto>>(`${this.baseUrl}/summary`)
      .pipe(map((res) => res.data));
  }

  // #endregion
}
