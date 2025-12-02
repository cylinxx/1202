
export enum OtaStatus {
  UPDATING = '更新中',
  COMPLETED = '已完成',
  FAILED = '失敗',
  PENDING = '待處理'
}

export enum FailureReason {
  DOWNLOAD_FAILED = '下載失敗',
  HASH_MISMATCH = '校驗碼不符',
  INSTALL_ERROR = '安裝錯誤',
  NO_RESPONSE = '設備無回應'
}

export interface Device {
  id: string;
  name:string;
  group: string;
  tags: string[];
}

export interface DeviceStatus {
  device: Device;
  status: OtaStatus;
  reason?: FailureReason;
  lastUpdate: string;
}

export interface StatusHistory {
  status: OtaStatus;
  timestamp: string;
  note?: string;
}

export interface OtaTask {
  id: string;
  releaseDate: string;
  version: string;
  description: string;
  targetCount: number;
  successCount: number;
  failureCount: number;
  deviceStatuses: DeviceStatus[];
  history: StatusHistory[];
}

export enum PackageType {
  APP = '應用程式',
  OS = '操作系統',
  FIRMWARE = '韌體',
}

export interface Package {
  id: string;
  name: string;
  version: string;
  type: PackageType;
  description: string;
  fileName: string;
  fileSize: string;
  uploadDate: string;
}

export enum View {
  DASHBOARD,
  REPORTS,
  PACKAGES,
}