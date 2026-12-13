import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  AssetAssignmentDto,
  AssetDetailDto,
  AssetFilterRequest,
  AssetHistoryDto,
  AssetListDto,
  AssetMarkRepairedDto,
  AssetRetireRequestDto,
  AssetSendToRepairDto,
  CreateAssetDto,
  PagedRequest,
  PagedResult,
  UpdateAssetDto,
} from '../models';

@Injectable({ providedIn: 'root' })
export class AssetsApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/assets`;

  // #endregion

  // #region Public Methods

  getPaged(filter?: AssetFilterRequest): Observable<PagedResult<AssetListDto>> {
    const params = buildHttpParams(filter);
    return this.http
      .get<ApiResponse<PagedResult<AssetListDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getById(id: number): Observable<AssetDetailDto> {
    return this.http
      .get<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  create(request: CreateAssetDto): Observable<AssetDetailDto> {
    return this.http
      .post<ApiResponse<AssetDetailDto>>(this.baseUrl, request)
      .pipe(map((res) => res.data));
  }

  update(id: number, request: UpdateAssetDto): Observable<AssetDetailDto> {
    return this.http
      .put<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}`, request)
      .pipe(map((res) => res.data));
  }

  delete(id: number): Observable<string> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.message));
  }

  retire(id: number, request: AssetRetireRequestDto): Observable<AssetDetailDto> {
    return this.http
      .post<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}/retire`, request)
      .pipe(map((res) => res.data));
  }

  sendToRepair(id: number, request: AssetSendToRepairDto): Observable<AssetDetailDto> {
    return this.http
      .post<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}/send-to-repair`, request)
      .pipe(map((res) => res.data));
  }

  markRepaired(id: number, request: AssetMarkRepairedDto): Observable<AssetDetailDto> {
    return this.http
      .post<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}/mark-repaired`, request)
      .pipe(map((res) => res.data));
  }

  getHistory(id: number, request?: PagedRequest): Observable<PagedResult<AssetHistoryDto>> {
    const params = buildHttpParams(request);
    return this.http
      .get<ApiResponse<PagedResult<AssetHistoryDto>>>(`${this.baseUrl}/${id}/history`, { params })
      .pipe(map((res) => res.data));
  }

  getAssignments(id: number, request?: PagedRequest): Observable<PagedResult<AssetAssignmentDto>> {
    const params = buildHttpParams(request);
    return this.http
      .get<ApiResponse<PagedResult<AssetAssignmentDto>>>(`${this.baseUrl}/${id}/assignments`, { params })
      .pipe(map((res) => res.data));
  }

  uploadImage(id: number, file: File): Observable<AssetDetailDto> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}/image`, formData)
      .pipe(map((res) => res.data));
  }

  removeImage(id: number): Observable<AssetDetailDto> {
    return this.http
      .delete<ApiResponse<AssetDetailDto>>(`${this.baseUrl}/${id}/image`)
      .pipe(map((res) => res.data));
  }

  // #endregion
}
