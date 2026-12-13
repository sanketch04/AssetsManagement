import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponseDto, CurrentUserDto, LoginRequestDto } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/auth`;

  // #endregion

  // #region Public Methods

  login(request: LoginRequestDto): Observable<AuthResponseDto> {
    return this.http
      .post<ApiResponse<AuthResponseDto>>(`${this.baseUrl}/login`, request)
      .pipe(map((res) => res.data));
  }

  me(): Observable<CurrentUserDto> {
    return this.http
      .get<ApiResponse<CurrentUserDto>>(`${this.baseUrl}/me`)
      .pipe(map((res) => res.data));
  }

  // #endregion
}
