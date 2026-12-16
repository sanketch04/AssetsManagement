// NgRx actions managing the active workspace scope (Company vs. Client assets).

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AssetScope } from '../../models';

export const ScopeActions = createActionGroup({
  source: 'Scope',
  events: {
    'Set Scope': props<{ scope: AssetScope }>(),
    'Reset Scope': emptyProps(),
  },
});
