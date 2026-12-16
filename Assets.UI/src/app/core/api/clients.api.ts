import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  ClientDetailDto,
  ClientFilterRequest,
  ClientListDto,
  ClientLookupDto,
  CreateClientDto,
  PagedResult,
  UpdateClientDto,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ClientsApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/clients`;

  // #endregion

  // #region Public Methods

  getPaged(filter?: ClientFilterRequest): Observable<PagedResult<ClientListDto>> {
    const params = buildHttpParams(filter);
    return this.http
      .get<ApiResponse<PagedResult<ClientListDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getDropdown(): Observable<ClientLookupDto[]> {
    return this.http
      .get<ApiResponse<ClientLookupDto[]>>(`${this.baseUrl}/dropdown`)
      .pipe(map((res) => res.data));
  }

  getById(id: number): Observable<ClientDetailDto> {
    return this.http
      .get<ApiResponse<ClientDetailDto>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  create(request: CreateClientDto): Observable<ClientDetailDto> {
    return this.http
      .post<ApiResponse<ClientDetailDto>>(this.baseUrl, request)
      .pipe(map((res) => res.data));
  }

  update(id: number, request: UpdateClientDto): Observable<ClientDetailDto> {
    return this.http
      .put<ApiResponse<ClientDetailDto>>(`${this.baseUrl}/${id}`, request)
      .pipe(map((res) => res.data));
  }

  deactivate(id: number): Observable<string> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.message));
  }

  // #endregion
}
