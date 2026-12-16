import { AssetCondition } from './enums.model';

export interface EmployeeDto {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  department: string;
  designation: string;
  isActive: boolean;
  activeAssetsCount: number;
  createdOn: string;
}

export interface EmployeeLookupDto {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
}

export interface EmployeeAssetItemDto {
  assignmentId: number;
  assetId: number;
  assetTag: string;
  assetName: string;
  brand: string;
  model: string;
  categoryName: string;
  isClientAsset: boolean;
  clientName: string | null;
  serialNumber: string | null;
  cost: number;
  assignedOn: string;
  returnedOn: string | null;
  conditionAtIssue: AssetCondition;
  conditionAtReturn: AssetCondition | null;
  hasDamage: boolean;
  damageNotes: string | null;
}

export interface EmployeeAssetOverviewDto {
  employee: EmployeeDto;
  totalCurrentAssetsCost: number;
  currentlyHeld: EmployeeAssetItemDto[];
  pastAssets: EmployeeAssetItemDto[];
}

export interface CreateEmployeeDto {
  fullName: string;
  email: string;
  phone: string | null;
  department: string;
  designation: string;
}

export interface UpdateEmployeeDto {
  fullName: string;
  email: string;
  phone: string | null;
  department: string;
  designation: string;
  isActive: boolean;
}
