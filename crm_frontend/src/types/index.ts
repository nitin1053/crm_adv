export interface User {
  id: number;
  username: string;
  roles: string[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  password: string;
}

export interface JwtResponse {
  token: string;
  id: number;
  username: string;
  roles: string[];
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  leadStage?: LeadStage;
  leadPriority?: LeadPriority;
  nextFollowUpAt?: string | null;
  estimatedValue?: number | string | null;
  leadSource?: string | null;
  interestedPropertyId?: number | null;
  interestedPropertyTitle?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  leadSource?: string;
}

export interface CustomerResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  leadStage?: LeadStage;
  leadPriority?: LeadPriority;
  nextFollowUpAt?: string | null;
  estimatedValue?: number | string | null;
  leadSource?: string | null;
  interestedPropertyId?: number | null;
  interestedPropertyTitle?: string | null;
  createdAt: string;
  updatedAt: string;
}

export enum LeadStage {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  VIEWING = 'VIEWING',
  OFFER = 'OFFER',
  WON = 'WON',
  LOST = 'LOST'
}

export enum LeadPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export interface LeadPipelineUpdateRequest {
  stage: LeadStage;
  priority: LeadPriority;
  nextFollowUpAt: string | null;
  estimatedValue: number | null;
  interestedPropertyId: number | null;
}

export interface LeadPipelineStats {
  totalLeads: number;
  overdueFollowUps: number;
  conversionRate: number | string;
  openPipelineValue: number | string;
  stageCounts: Partial<Record<LeadStage, number>>;
  stageValues: Partial<Record<LeadStage, number | string>>;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
}

// Re-export property types
export * from './property';
