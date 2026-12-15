import { PagedRequest } from './api-response.model';
import { AssetAssignmentDto } from './assignment.model';
import { AssetCondition, AssetHistoryEventType, AssetStatus } from './enums.model';

export interface AssetListDto {
  id: number;
  assetTag: string;
  serialNumber: string | null;
  name: string;
  brand: string;
  model: string;
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  purchaseDate: string;
  cost: number;
  warrantyExpiryDate: string | null;
  location: string;
  imagePath: string | null;
  status: AssetStatus;
  currentCondition: AssetCondition;
  currentHolderEmployeeId: number | null;
  currentHolderName: string | null;
  currentHolderEmployeeCode: string | null;
  currentHolderAssignedOn: string | null;
}

export interface AssetDetailDto {
  id: number;
  assetTag: string;
  serialNumber: string | null;
  name: string;
  brand: string;
  model: string;
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  requiresSerialNumber: boolean;
  purchaseDate: string;
  cost: number;
  warrantyExpiryDate: string | null;
  location: string;
  status: AssetStatus;
  currentCondition: AssetCondition;
  specsJson: string;
  specs: Record<string, string | number | boolean | null>;
  notes: string | null;
  imagePath: string | null;
  rowVersion: string;
  currentHolderEmployeeId: number | null;
  currentHolderName: string | null;
  currentHolderEmployeeCode: string | null;
  currentHolderAssignedOn: string | null;
  currentAssignment: AssetAssignmentDto | null;
  createdOn: string;
  modifiedOn: string | null;
}

export interface AssetFilterRequest extends PagedRequest {
  categoryId?: number;
  status?: AssetStatus;
  condition?: AssetCondition;
  warrantyExpiringInDays?: number;
  assignedEmployeeId?: number;
  isAssigned?: boolean;
  isDamaged?: boolean;
}

export interface CreateAssetDto {
  serialNumber: string | null;
  name: string;
  brand: string;
  model: string;
  categoryId: number;
  purchaseDate: string;
  cost: number;
  warrantyExpiryDate: string | null;
  location: string;
  currentCondition: AssetCondition;
  specsJson: string;
  notes: string | null;
}

export interface UpdateAssetDto {
  serialNumber: string | null;
  name: string;
  brand: string;
  model: string;
  categoryId: number;
  purchaseDate: string;
  cost: number;
  warrantyExpiryDate: string | null;
  location: string;
  currentCondition: AssetCondition;
  specsJson: string;
  notes: string | null;
  rowVersion: string;
}

export interface AssetRetireRequestDto {
  reason: string;
}

export interface AssetSendToRepairDto {
  reason: string;
}

export interface AssetMarkRepairedDto {
  condition: AssetCondition;
  notes: string | null;
}

export interface AssetHistoryDto {
  id: number;
  assetId: number;
  assetTag: string;
  assetName: string;
  eventType: AssetHistoryEventType;
  description: string;
  employeeId: number | null;
  employeeName: string | null;
  assignmentId: number | null;
  performedByUserId: number;
  performedByName: string;
  eventOn: string;
}
