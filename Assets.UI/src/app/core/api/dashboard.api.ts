import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import { ApiResponse, AssetScope, DashboardSummaryDto } from '../models';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/dashboard`;

  // #endregion

  // #region Public Methods

  getSummary(categoryId?: number | null, scope?: AssetScope): Observable<DashboardSummaryDto> {
    const params = buildHttpParams({
      categoryId: categoryId ?? undefined,
      scope: scope ?? undefined,
    });
    return this.http
      .get<ApiResponse<DashboardSummaryDto>>(`${this.baseUrl}/summary`, { params })
      .pipe(map((res) => res.data));
  }

  // #endregion
}
