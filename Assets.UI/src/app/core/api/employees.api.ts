import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  CreateEmployeeDto,
  EmployeeAssetOverviewDto,
  EmployeeDto,
  EmployeeLookupDto,
  PagedRequest,
  PagedResult,
  UpdateEmployeeDto,
} from '../models';

export interface EmployeeFilterRequest extends PagedRequest {
  department?: string;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class EmployeesApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/employees`;

  // #endregion

  // #region Public Methods

  getPaged(filter?: EmployeeFilterRequest): Observable<PagedResult<EmployeeDto>> {
    const params = buildHttpParams(filter);
    return this.http
      .get<ApiResponse<PagedResult<EmployeeDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getDropdown(): Observable<EmployeeLookupDto[]> {
    return this.http
      .get<ApiResponse<EmployeeLookupDto[]>>(`${this.baseUrl}/dropdown`)
      .pipe(map((res) => res.data));
  }

  search(query: string): Observable<EmployeeLookupDto[]> {
    const params = buildHttpParams({ q: query });
    return this.http
      .get<ApiResponse<EmployeeLookupDto[]>>(`${this.baseUrl}/search`, { params })
      .pipe(map((res) => res.data));
  }

  getById(id: number): Observable<EmployeeDto> {
    return this.http
      .get<ApiResponse<EmployeeDto>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  getAssets(id: number): Observable<EmployeeAssetOverviewDto> {
    return this.http
      .get<ApiResponse<EmployeeAssetOverviewDto>>(`${this.baseUrl}/${id}/assets`)
      .pipe(map((res) => res.data));
  }

  create(request: CreateEmployeeDto): Observable<EmployeeDto> {
    return this.http
      .post<ApiResponse<EmployeeDto>>(this.baseUrl, request)
      .pipe(map((res) => res.data));
  }

  update(id: number, request: UpdateEmployeeDto): Observable<EmployeeDto> {
    return this.http
      .put<ApiResponse<EmployeeDto>>(`${this.baseUrl}/${id}`, request)
      .pipe(map((res) => res.data));
  }

  deactivate(id: number): Observable<string> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.message));
  }

  // #endregion
}
