// NgRx actions for client list, detail overview, client assets, and CRUD mutations.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AssetListDto,
  ClientDetailDto,
  ClientFilterRequest,
  ClientListDto,
  CreateClientDto,
  PagedRequest,
  PagedResult,
  UpdateClientDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const ClientsActions = createActionGroup({
  source: 'Clients',
  events: {
    'Load Clients': props<{ query: ClientFilterRequest }>(),
    'Load Clients Success': props<{
      key: string;
      paged: PagedResult<ClientListDto>;
      loadedAt: number;
    }>(),
    'Load Clients Failure': props<{ key: string }>(),
    'Clear Detail': emptyProps(),
    'Load Client Detail': props<{ clientId: number; assetsRequest?: PagedRequest }>(),
    'Load Client Detail Success': props<{
      client: ClientDetailDto;
      assets: PagedResult<AssetListDto>;
    }>(),
    'Load Client Detail Failure': props<{ error: string }>(),
    'Load Client Assets Page': props<{ clientId: number; request: PagedRequest }>(),
    'Load Client Assets Page Success': props<{ assets: PagedResult<AssetListDto> }>(),
    'Load Client Assets Page Failure': emptyProps(),
    'Create Client': props<{ request: CreateClientDto }>(),
    'Create Client Success': props<{ client: ClientDetailDto }>(),
    'Create Client Failure': props<{ error: ParsedApiError }>(),
    'Update Client': props<{ id: number; request: UpdateClientDto }>(),
    'Update Client Success': props<{ client: ClientDetailDto }>(),
    'Update Client Failure': props<{ error: ParsedApiError }>(),
    'Deactivate Client': props<{ id: number }>(),
    'Deactivate Client Success': emptyProps(),
    'Deactivate Client Failure': emptyProps(),
    'Reset Save Status': emptyProps(),
    'Reset Deactivate Status': emptyProps(),
  },
});
