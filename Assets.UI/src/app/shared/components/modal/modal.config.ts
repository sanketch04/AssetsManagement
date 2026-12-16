export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '3xl' | 'metric';

export const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  '3xl': 'max-w-3xl',
  metric: 'max-w-xl',
};

export const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
