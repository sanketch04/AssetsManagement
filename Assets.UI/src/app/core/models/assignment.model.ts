import { PagedRequest } from './api-response.model';
import { AssetCondition, AssetScope } from './enums.model';

export interface AssetAssignmentDto {
  id: number;
  assetId: number;
  assetTag: string;
  assetName: string;
  categoryName: string;
  isClientAsset: boolean;
  clientName: string | null;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  employeeDepartment: string;
  assignedByUserId: number;
  assignedByName: string;
  assignedOn: string;
  conditionAtIssue: AssetCondition;
  issueRemarks: string | null;
  returnedOn: string | null;
  collectedByUserId: number | null;
  collectedByName: string | null;
  conditionAtReturn: AssetCondition | null;
  hasDamage: boolean;
  damageNotes: string | null;
  returnRemarks: string | null;
  isActive: boolean;
}

export interface AssignAssetDto {
  assetId: number;
  employeeId: number;
  assignedOn: string | null;
  conditionAtIssue: AssetCondition;
  remarks: string | null;
}

export interface ReturnAssetDto {
  returnedOn: string | null;
  conditionAtReturn: AssetCondition;
  hasDamage: boolean;
  damageNotes: string | null;
  remarks: string | null;
}

export interface AssignmentFilterRequest extends PagedRequest {
  isActive?: boolean;
  employeeId?: number;
  assetId?: number;
  scope?: AssetScope;
  clientId?: number;
  fromDate?: string;
  toDate?: string;
}
