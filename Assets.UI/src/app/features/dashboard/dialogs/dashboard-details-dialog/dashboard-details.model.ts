import { AssetListDto } from '../../../../core/models';

export type DashboardDetailsKind =
  | 'UNDER_REPAIR'
  | 'DAMAGED'
  | 'RETIRED'
  | 'EMPLOYEES_HOLDING';

export interface DashboardEmployeeHoldingItem {
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  department: string | null;
  designation: string | null;
  assets: AssetListDto[];
}
