// NgRx actions for asset CRUD, dynamic specs, image upload/removal, detail timeline/assignments, and lifecycle actions.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AssetAssignmentDto,
  AssetDetailDto,
  AssetFilterRequest,
  AssetHistoryDto,
  AssetListDto,
  AssetMarkRepairedDto,
  AssetRetireRequestDto,
  AssetSendToRepairDto,
  CategoryDto,
  CategoryFieldDefinitionDto,
  ClientLookupDto,
  CreateAssetDto,
  PagedRequest,
  PagedResult,
  UpdateAssetDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const AssetsActions = createActionGroup({
  source: 'Assets',
  events: {
    'Load Assets': props<{ query: AssetFilterRequest }>(),
    'Load Assets Success': props<{
      key: string;
      paged: PagedResult<AssetListDto>;
      loadedAt: number;
    }>(),
    'Load Assets Failure': props<{ key: string }>(),
    'Load List Categories': emptyProps(),
    'Load List Categories Success': props<{ categories: CategoryDto[] }>(),
    'Load List Clients': emptyProps(),
    'Load List Clients Success': props<{ clients: ClientLookupDto[] }>(),
    'Clear Form State': emptyProps(),
    'Load Form Data': props<{ assetId: number | null }>(),
    'Load Form Data Success': props<{
      categories: CategoryDto[];
      clients: ClientLookupDto[];
      asset: AssetDetailDto | null;
    }>(),
    'Load Form Data Failure': emptyProps(),
    'Create Asset': props<{
      request: CreateAssetDto;
      pendingImageFile: File | null;
      redirectToDetail?: boolean;
    }>(),
    'Create Asset Success': props<{ asset: AssetDetailDto }>(),
    'Create Asset Failure': props<{ error: ParsedApiError }>(),
    'Update Asset': props<{ id: number; request: UpdateAssetDto }>(),
    'Update Asset Success': props<{ asset: AssetDetailDto }>(),
    'Update Asset Failure': props<{ error: ParsedApiError }>(),
    'Upload Image': props<{ assetId: number; file: File }>(),
    'Upload Image Success': props<{ asset: AssetDetailDto }>(),
    'Upload Image Failure': emptyProps(),
    'Remove Image': props<{ assetId: number }>(),
    'Remove Image Success': props<{ asset: AssetDetailDto }>(),
    'Remove Image Failure': emptyProps(),
    'Reset Image Status': emptyProps(),
    'Clear Detail State': emptyProps(),
    'Load Asset Detail': props<{ assetId: number }>(),
    'Load Asset Detail Success': props<{ asset: AssetDetailDto }>(),
    'Load Asset Detail Failure': props<{ error: string }>(),
    'Load Field Template': props<{ categoryId: number }>(),
    'Load Field Template Success': props<{ fields: CategoryFieldDefinitionDto[] }>(),
    'Load Asset History': props<{ assetId: number }>(),
    'Load Asset History Success': props<{ history: AssetHistoryDto[] }>(),
    'Load Asset History Failure': emptyProps(),
    'Load Asset Assignments': props<{ assetId: number; request: PagedRequest }>(),
    'Load Asset Assignments Success': props<{ assignments: PagedResult<AssetAssignmentDto> }>(),
    'Load Asset Assignments Failure': emptyProps(),
    'Send To Repair': props<{ id: number; request: AssetSendToRepairDto }>(),
    'Send To Repair Success': props<{ asset: AssetDetailDto }>(),
    'Send To Repair Failure': props<{ error: ParsedApiError }>(),
    'Mark Repaired': props<{ id: number; request: AssetMarkRepairedDto }>(),
    'Mark Repaired Success': props<{ asset: AssetDetailDto }>(),
    'Mark Repaired Failure': props<{ error: ParsedApiError }>(),
    'Retire Asset': props<{ id: number; request: AssetRetireRequestDto }>(),
    'Retire Asset Success': props<{ asset: AssetDetailDto }>(),
    'Retire Asset Failure': props<{ error: ParsedApiError }>(),
    'Delete Asset': props<{ id: number }>(),
    'Delete Asset Success': emptyProps(),
    'Delete Asset Failure': emptyProps(),
    'Reset Action Status': emptyProps(),
    'Reset Delete Status': emptyProps(),
  },
});
