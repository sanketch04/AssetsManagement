// Side effects for fetching active dashboard categories, summary SWR cache/prefetch, and KPI popup details.

import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable, catchError, EMPTY, forkJoin, map, of, switchMap, withLatestFrom } from 'rxjs';
import { AssetsApi } from '../../../core/api/assets.api';
import { CategoriesApi } from '../../../core/api/categories.api';
import { DashboardApi } from '../../../core/api/dashboard.api';
import { EmployeesApi } from '../../../core/api/employees.api';
import { AssetFilterRequest, AssetListDto, CategoryDto, EmployeeLookupDto } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ReferenceActions } from '../../../core/state/reference/reference.actions';
import {
  selectCategoriesLoaded,
  selectReferenceCategories,
} from '../../../core/state/reference/reference.selectors';
import { extractApiError } from '../../../shared/utils/error.util';
import { isCacheStale } from '../../../shared/utils/query-cache.util';
import { DashboardEmployeeHoldingItem } from '../dialogs/dashboard-details-dialog/dashboard-details.model';
import {
  DASHBOARD_METRIC_META,
  METRIC_LIST_PAGE_SIZE,
} from '../dialogs/dashboard-metric-dialog/dashboard-metric.config';
import { DashboardActions } from './dashboard.actions';
import { buildDashboardSummaryKey } from './dashboard.reducer';
import {
  selectDashboardHasInitializedCategory,
  selectDashboardSummaryCache,
  selectSelectedCategoryId,
} from './dashboard.selectors';

const MAX_API_PAGE_SIZE = 100;

@Injectable()
export class DashboardEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly dashboardApi = inject(DashboardApi);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly assetsApi = inject(AssetsApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  initializeDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.initializeDashboard),
      withLatestFrom(
        this.store.select(selectReferenceCategories),
        this.store.select(selectCategoriesLoaded),
        this.store.select(selectDashboardHasInitializedCategory),
        this.store.select(selectSelectedCategoryId),
      ),
      switchMap(([{ scope }, cachedCategories, categoriesLoaded, hasInitialized, existingCatId]) => {
        if (categoriesLoaded) {
          const selectedCategoryId = hasInitialized
            ? existingCatId
            : this.pickDefaultCategoryId(cachedCategories);

          if (!hasInitialized) {
            return of(
              DashboardActions.initializeDashboardCategoriesLoaded({
                categories: cachedCategories,
                selectedCategoryId,
              }),
              DashboardActions.loadSummary({ categoryId: selectedCategoryId, scope }),
            );
          }

          return of(DashboardActions.loadSummary({ categoryId: selectedCategoryId, scope }));
        }

        return this.categoriesApi
          .getPaged({ page: 1, pageSize: 100, isActive: true, sortBy: 'name', sortDirection: 'asc' })
          .pipe(
            switchMap((res) => {
              const selectedCategoryId = hasInitialized
                ? existingCatId
                : this.pickDefaultCategoryId(res.items);

              return of(
                ReferenceActions.loadCategoriesSuccess({ categories: res.items }),
                DashboardActions.initializeDashboardCategoriesLoaded({
                  categories: res.items,
                  selectedCategoryId,
                }),
                DashboardActions.loadSummary({ categoryId: selectedCategoryId, scope }),
              );
            }),
            catchError(() =>
              of(
                ReferenceActions.loadCategoriesFailure(),
                DashboardActions.initializeDashboardCategoriesLoaded({
                  categories: [],
                  selectedCategoryId: null,
                }),
                DashboardActions.loadSummary({ categoryId: null, scope }),
              ),
            ),
          );
      }),
    ),
  );

  selectCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.selectCategory),
      map(({ categoryId, scope }) => DashboardActions.loadSummary({ categoryId, scope })),
    ),
  );

  loadSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadSummary),
      switchMap(({ categoryId, scope }) => {
        const key = buildDashboardSummaryKey(scope, categoryId);
        return this.dashboardApi.getSummary(categoryId, scope).pipe(
          map((summary) =>
            DashboardActions.loadSummarySuccess({
              key,
              summary,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) =>
            of(
              DashboardActions.loadSummaryFailure({
                key,
                error: extractApiError(err, 'Failed to load dashboard summary.').message,
              }),
            ),
          ),
        );
      }),
    ),
  );

  prefetchSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.prefetchSummary),
      withLatestFrom(
        this.store.select(selectSelectedCategoryId),
        this.store.select(selectDashboardSummaryCache),
      ),
      switchMap(([{ scope }, categoryId, summaryCache]) => {
        const key = buildDashboardSummaryKey(scope, categoryId);
        const existing = summaryCache[key];
        if (existing && !isCacheStale(existing.loadedAt)) {
          return EMPTY;
        }

        return this.dashboardApi.getSummary(categoryId, scope).pipe(
          map((summary) =>
            DashboardActions.prefetchSummarySuccess({
              key,
              summary,
              loadedAt: Date.now(),
            }),
          ),
          catchError(() => EMPTY),
        );
      }),
    ),
  );

  loadDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadDetails),
      switchMap(({ kind, scope, categoryId, page = 1, pageSize = 20 }) => {
        if (kind === 'EMPLOYEES_HOLDING') {
          return forkJoin({
            assets: this.loadAllAssignedAssets(scope, categoryId),
            employees: this.employeesApi.getDropdown(),
          }).pipe(
            map(({ assets, employees }) =>
              DashboardActions.loadDetailsEmployeesSuccess({
                employees: this.groupAssetsByEmployee(assets, employees),
              }),
            ),
            catchError((err: unknown) => this.handleDetailsError(err)),
          );
        }

        const filter: AssetFilterRequest = {
          scope,
          categoryId: categoryId ?? undefined,
          page,
          pageSize,
          sortBy: 'name',
          sortDirection: 'asc',
          ...(kind === 'UNDER_REPAIR' ? { status: 'UnderRepair' } : {}),
          ...(kind === 'RETIRED' ? { status: 'Retired' } : {}),
          ...(kind === 'DAMAGED' ? { isDamaged: true } : {}),
        };

        return this.assetsApi.getPaged(filter).pipe(
          map((assets) => DashboardActions.loadDetailsAssetsSuccess({ assets })),
          catchError((err: unknown) => this.handleDetailsError(err)),
        );
      }),
    ),
  );

  loadMetricAssets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadMetricAssets),
      switchMap(({ kind, scope, categoryId }) => {
        const meta = DASHBOARD_METRIC_META[kind];
        const filter: AssetFilterRequest = {
          scope,
          categoryId,
          page: 1,
          pageSize: METRIC_LIST_PAGE_SIZE,
          sortBy: meta.isCost ? 'cost' : 'name',
          sortDirection: meta.isCost ? 'desc' : 'asc',
          ...meta.assetFilter,
        };

        return this.assetsApi.getPaged(filter).pipe(
          map((assets) => DashboardActions.loadMetricAssetsSuccess({ assets })),
          catchError((err: unknown) =>
            of(
              DashboardActions.loadMetricAssetsFailure({
                error: this.extractErrorAndNotify(err, 'Failed to load metric assets.'),
              }),
            ),
          ),
        );
      }),
    ),
  );

  // #endregion

  // #region Private Methods

  private pickDefaultCategoryId(categories: CategoryDto[]): number | null {
    const laptop =
      categories.find(
        (c) => c.code.toUpperCase() === 'LAP' || c.name.trim().toLowerCase() === 'laptop',
      ) ?? categories.find((c) => c.name.toLowerCase().includes('laptop'));
    return laptop ? laptop.id : null;
  }

  private loadAllAssignedAssets(
    scope: AssetFilterRequest['scope'],
    categoryId: number | null,
  ): Observable<AssetListDto[]> {
    const baseFilter: AssetFilterRequest = {
      scope,
      isAssigned: true,
      categoryId: categoryId ?? undefined,
      page: 1,
      pageSize: MAX_API_PAGE_SIZE,
      sortBy: 'name',
      sortDirection: 'asc',
    };

    return this.assetsApi.getPaged(baseFilter).pipe(
      switchMap((firstPage) => {
        if (!firstPage.hasNextPage) {
          return of(firstPage.items);
        }

        const remainingPages = Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
          this.assetsApi.getPaged({ ...baseFilter, page: index + 2 }),
        );

        return forkJoin(remainingPages).pipe(
          map((pages) => [...firstPage.items, ...pages.flatMap((p) => p.items)]),
        );
      }),
    );
  }

  private groupAssetsByEmployee(
    assets: AssetListDto[],
    employees: EmployeeLookupDto[],
  ): DashboardEmployeeHoldingItem[] {
    const lookup = new Map<number, EmployeeLookupDto>(employees.map((e) => [e.id, e]));
    const grouped = new Map<number, DashboardEmployeeHoldingItem>();

    for (const asset of assets) {
      if (asset.currentHolderEmployeeId === null) {
        continue;
      }

      const employeeId = asset.currentHolderEmployeeId;
      const emp = lookup.get(employeeId);
      const existing = grouped.get(employeeId);

      if (existing) {
        existing.assets.push(asset);
        continue;
      }

      grouped.set(employeeId, {
        employeeId,
        employeeCode: emp?.employeeCode ?? asset.currentHolderEmployeeCode ?? '',
        employeeName: emp?.fullName ?? asset.currentHolderName ?? 'Unknown Employee',
        department: emp?.department ?? null,
        designation: emp?.designation ?? null,
        assets: [asset],
      });
    }

    return Array.from(grouped.values()).sort((a, b) =>
      a.employeeName.localeCompare(b.employeeName),
    );
  }

  private handleDetailsError(err: unknown) {
    const message = this.extractErrorAndNotify(err, 'Failed to load details.');
    return of(DashboardActions.loadDetailsFailure({ error: message }));
  }

  private extractErrorAndNotify(err: unknown, fallbackMessage: string): string {
    const message = extractApiError(err, fallbackMessage).message;
    if (
      !(
        err instanceof HttpErrorResponse &&
        (err.status === 401 || err.status === 403 || err.status === 0)
      )
    ) {
      this.toastService.error(message);
    }
    return message;
  }

  // #endregion
}
