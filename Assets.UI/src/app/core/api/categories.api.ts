import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildHttpParams } from '../../shared/utils/http-params.util';
import {
  ApiResponse,
  CategoryDto,
  CategoryFieldDefinitionDto,
  CreateCategoryDto,
  PagedRequest,
  PagedResult,
  UpdateCategoryDto,
} from '../models';

export interface CategoryFilterRequest extends PagedRequest {
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class CategoriesApi {
  // #region Fields

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/categories`;

  // #endregion

  // #region Public Methods

  getPaged(filter?: CategoryFilterRequest): Observable<PagedResult<CategoryDto>> {
    const params = buildHttpParams(filter);
    return this.http
      .get<ApiResponse<PagedResult<CategoryDto>>>(this.baseUrl, { params })
      .pipe(map((res) => res.data));
  }

  getById(id: number): Observable<CategoryDto> {
    return this.http
      .get<ApiResponse<CategoryDto>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  getFieldTemplate(id: number): Observable<CategoryFieldDefinitionDto[]> {
    return this.http
      .get<ApiResponse<CategoryFieldDefinitionDto[]>>(`${this.baseUrl}/${id}/field-template`)
      .pipe(map((res) => res.data));
  }

  create(request: CreateCategoryDto): Observable<CategoryDto> {
    return this.http
      .post<ApiResponse<CategoryDto>>(this.baseUrl, request)
      .pipe(map((res) => res.data));
  }

  update(id: number, request: UpdateCategoryDto): Observable<CategoryDto> {
    return this.http
      .put<ApiResponse<CategoryDto>>(`${this.baseUrl}/${id}`, request)
      .pipe(map((res) => res.data));
  }

  deactivate(id: number): Observable<string> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.message));
  }

  // #endregion
}
