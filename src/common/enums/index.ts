export enum AssetType {
  WORKSTATION = 'workstation',
  SERVER = 'server',
  NETWORK = 'network',
  CLOUD = 'cloud',
  MOBILE = 'mobile',
  IOT = 'iot',
}

export enum AssetStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  MAINTENANCE = 'maintenance',
  DECOMMISSIONED = 'decommissioned',
}

export enum Criticality {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum Severity {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFO = 'info',
}

export enum VulnStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  PATCHED = 'patched',
  ACCEPTED = 'accepted',
}

export enum IncidentStatus {
  OPEN = 'open',
  INVESTIGATING = 'investigating',
  CONTAINED = 'contained',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export enum UserRole {
  ADMIN = 'admin',
  ANALYST = 'analyst',
  VIEWER = 'viewer',
}

export enum AgentType {
  EDR = 'edr',
  AV = 'av',
  WAF = 'waf',
  FIREWALL = 'firewall',
  SOAR = 'soar',
}

export enum AgentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
}

export enum WafStatus {
  NA = 'N/A',
  PROTECTED = 'PROTECTED',
  UNPROTECTED = 'UNPROTECTED',
}

export enum AssetLifecycleStage {
  DISCOVERY = 'discovery',
  ONBOARDING = 'onboarding',
  ACTIVE_MONITORING = 'active_monitoring',
  INCIDENT_HISTORY = 'incident_history',
  DECOMMISSIONED = 'decommissioned',
}

export enum AssetRiskLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum ComplianceFramework {
  ISO_27001 = 'iso_27001',
  NIST_CSF = 'nist_csf',
  INTERNAL_IIV = 'internal_iiv',
}
