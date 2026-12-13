import { CategoryFieldType } from './enums.model';

export interface CategoryFieldDefinitionDto {
  key: string;
  label: string;
  type: CategoryFieldType;
  required: boolean;
  options?: string[] | null;
}

export interface CategoryDto {
  id: number;
  name: string;
  code: string;
  description: string | null;
  requiresSerialNumber: boolean;
  fieldTemplateJson: string;
  fields: CategoryFieldDefinitionDto[];
  isActive: boolean;
  createdOn: string;
}

export interface CreateCategoryDto {
  name: string;
  code: string;
  description: string | null;
  requiresSerialNumber: boolean;
  fieldTemplateJson: string;
}

export interface UpdateCategoryDto {
  name: string;
  code: string;
  description: string | null;
  requiresSerialNumber: boolean;
  fieldTemplateJson: string;
  isActive: boolean;
}
