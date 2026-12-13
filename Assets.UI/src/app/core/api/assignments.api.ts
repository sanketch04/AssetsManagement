import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  AssetAssignmentDto,
  AssignAssetDto,
  AssignmentFilterRequest,
  PagedResult,
  ReturnAssetDto,
} from '../models';

@Injectable({ providedIn: 'root' })
export class AssignmentsApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/assignments`;

  // #endregion

  // #region Public Methods

  getPaged(filter?: AssignmentFilterRequest): Observable<PagedResult<AssetAssignmentDto>> {
    const params = buildHttpParams(filter);
    return this.http
      .get<ApiResponse<PagedResult<AssetAssignmentDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  assign(request: AssignAssetDto): Observable<AssetAssignmentDto> {
    return this.http
      .post<ApiResponse<AssetAssignmentDto>>(`${this.baseUrl}/assign`, request)
      .pipe(map((res) => res.data));
  }

  returnAsset(assignmentId: number, request: ReturnAssetDto): Observable<AssetAssignmentDto> {
    return this.http
      .post<ApiResponse<AssetAssignmentDto>>(`${this.baseUrl}/${assignmentId}/return`, request)
      .pipe(map((res) => res.data));
  }

  // #endregion
}
