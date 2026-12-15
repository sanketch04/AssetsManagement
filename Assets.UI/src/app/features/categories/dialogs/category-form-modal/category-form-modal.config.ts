import { CategoryFieldType } from '../../../../core/models';

export const FIELD_TYPES: readonly { value: CategoryFieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean (Yes/No)' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Select (Options)' },
];
