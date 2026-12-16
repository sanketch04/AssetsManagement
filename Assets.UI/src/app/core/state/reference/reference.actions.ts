// Root NgRx actions for session-scoped active categories and clients lookup caching.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CategoryDto, ClientLookupDto } from '../../models';

export const ReferenceActions = createActionGroup({
  source: 'Reference',
  events: {
    'Load Categories': emptyProps(),
    'Load Categories Success': props<{ categories: CategoryDto[] }>(),
    'Load Categories Failure': emptyProps(),
    'Invalidate Categories': emptyProps(),
    'Load Clients': emptyProps(),
    'Load Clients Success': props<{ clients: ClientLookupDto[] }>(),
    'Load Clients Failure': emptyProps(),
    'Invalidate Clients': emptyProps(),
  },
});
