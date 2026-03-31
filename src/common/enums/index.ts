export enum AssetType {
  WORKSTATION = 'workstation',
  SERVER = 'server',
  NETWORK = 'network',
  CLOUD = 'cloud',
  MOBILE = 'mobile',
}

export enum AssetStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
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
}

export enum AgentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
}
