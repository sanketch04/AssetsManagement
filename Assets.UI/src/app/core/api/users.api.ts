import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  CreateUserDto,
  PagedRequest,
  PagedResult,
  ResetPasswordDto,
  UpdateUserDto,
  UserDto,
} from '../models';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/users`;

  // #endregion

  // #region Public Methods

  getPaged(request?: PagedRequest): Observable<PagedResult<UserDto>> {
    const params = buildHttpParams(request);
    return this.http
      .get<ApiResponse<PagedResult<UserDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getById(id: number): Observable<UserDto> {
    return this.http
      .get<ApiResponse<UserDto>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  create(request: CreateUserDto): Observable<UserDto> {
    return this.http
      .post<ApiResponse<UserDto>>(this.baseUrl, request)
      .pipe(map((res) => res.data));
  }

  update(id: number, request: UpdateUserDto): Observable<UserDto> {
    return this.http
      .put<ApiResponse<UserDto>>(`${this.baseUrl}/${id}`, request)
      .pipe(map((res) => res.data));
  }

  deactivate(id: number): Observable<string> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.message));
  }

  resetPassword(id: number, request: ResetPasswordDto): Observable<string> {
    return this.http
      .post<ApiResponse<unknown>>(`${this.baseUrl}/${id}/reset-password`, request)
      .pipe(map((res) => res.message));
  }

  // #endregion
}
