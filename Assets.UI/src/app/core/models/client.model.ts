import { PagedRequest } from './api-response.model';

export interface ClientListDto {
  id: number;
  code: string;
  name: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  address: string | null;
  isActive: boolean;
  totalAssetsCount: number;
  assignedAssetsCount: number;
  createdOn: string;
}

export interface ClientDetailDto {
  id: number;
  code: string;
  name: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  address: string | null;
  notes: string | null;
  isActive: boolean;
  totalAssetsCount: number;
  assignedAssetsCount: number;
  availableAssetsCount: number;
  underRepairAssetsCount: number;
  createdOn: string;
  modifiedOn: string | null;
}

export interface ClientLookupDto {
  id: number;
  code: string;
  name: string;
  contactPersonName: string;
  contactEmail: string;
}

export interface CreateClientDto {
  name: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  address: string | null;
  notes: string | null;
}

export interface UpdateClientDto {
  name: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  address: string | null;
  notes: string | null;
  isActive: boolean;
}

export interface ClientFilterRequest extends PagedRequest {
  isActive?: boolean;
}
