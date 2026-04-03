/** 公牛去势 — 申请 / 审核 / 实施 / 归档（前端演示） */

export type CastrationStatus =
  | 'pending_village'
  | 'pending_township'
  | 'pending_implement'
  | 'archived'
  | 'rejected'

export interface AuditBrief {
  opinion: string
  attachmentNote: string
  at?: string
}

export interface CastrationImplementation {
  actualDate: string
  method: string
  detail: string
  photoBeforeNote: string
  photoAfterNote: string
  signDocNote: string
  /** 须为备案防疫员（演示） */
  implementOfficerName: string
  at?: string
}

export interface CastrationRow {
  id: string
  farmerId: string
  farmerName: string
  villageName: string
  townshipName: string
  bullCount: number
  ageMonthsAvg: number
  expectedDate: string
  /** 责任防疫员（申请时指定） */
  officerName: string
  status: CastrationStatus
  rejectReason?: string
  villageAudit?: AuditBrief
  townshipAudit?: AuditBrief
  implementation?: CastrationImplementation
  archivedAt?: string
  remark?: string
}

/** 备案防疫员名单（实施环节必选） */
export const registeredOfficers = ['顿珠', '洛桑', '尼玛', '白玛', '索朗', '格桑防疫员']

export interface OfficerPerformanceMock {
  officerName: string
  tasksAssigned: number
  tasksCompleted: number
  passRatePercent: number
}

export const mockOfficerPerformance: OfficerPerformanceMock[] = [
  { officerName: '顿珠', tasksAssigned: 28, tasksCompleted: 26, passRatePercent: 96 },
  { officerName: '洛桑', tasksAssigned: 22, tasksCompleted: 20, passRatePercent: 94 },
  { officerName: '尼玛', tasksAssigned: 18, tasksCompleted: 17, passRatePercent: 100 },
  { officerName: '白玛', tasksAssigned: 15, tasksCompleted: 14, passRatePercent: 93 },
  { officerName: '索朗', tasksAssigned: 12, tasksCompleted: 11, passRatePercent: 92 },
  { officerName: '格桑防疫员', tasksAssigned: 9, tasksCompleted: 8, passRatePercent: 95 },
]

export const mockCastrations: CastrationRow[] = [
  {
    id: 'cs-001',
    farmerId: 'fm-001',
    farmerName: '扎西顿珠',
    villageName: '幸福村',
    townshipName: '南木林镇',
    bullCount: 2,
    ageMonthsAvg: 14,
    expectedDate: '2026-04-01',
    officerName: '顿珠',
    status: 'pending_village',
  },
  {
    id: 'cs-002',
    farmerId: 'fm-002',
    farmerName: '次仁旺姆',
    villageName: '幸福村',
    townshipName: '南木林镇',
    bullCount: 1,
    ageMonthsAvg: 18,
    expectedDate: '2026-03-20',
    officerName: '洛桑',
    status: 'pending_township',
    villageAudit: {
      opinion: '材料齐全，同意上报',
      attachmentNote: '村级审核表.pdf',
      at: new Date().toISOString(),
    },
  },
  {
    id: 'cs-003',
    farmerId: 'fm-004',
    farmerName: '白玛央金',
    villageName: '艾玛村',
    townshipName: '艾玛乡',
    bullCount: 3,
    ageMonthsAvg: 12,
    expectedDate: '2026-03-25',
    officerName: '尼玛',
    status: 'pending_implement',
    villageAudit: {
      opinion: '同意',
      attachmentNote: '村签章.jpg',
      at: new Date().toISOString(),
    },
    townshipAudit: {
      opinion: '乡站复审通过',
      attachmentNote: '乡畜牧站批复.pdf',
      at: new Date().toISOString(),
    },
  },
  {
    id: 'cs-004',
    farmerId: 'fm-006',
    farmerName: '格桑拉姆',
    villageName: '卡孜村',
    townshipName: '卡孜乡',
    bullCount: 1,
    ageMonthsAvg: 20,
    expectedDate: '2026-02-10',
    officerName: '白玛',
    status: 'archived',
    villageAudit: { opinion: '通过', attachmentNote: '村.pdf', at: new Date().toISOString() },
    townshipAudit: { opinion: '通过', attachmentNote: '乡.pdf', at: new Date().toISOString() },
    implementation: {
      actualDate: '2026-02-12',
      method: '血去势',
      detail: '术后消炎 3 天，未见异常',
      photoBeforeNote: '去势前_001.jpg',
      photoAfterNote: '去势后_001.jpg',
      signDocNote: '户主签字确认书.pdf',
      implementOfficerName: '白玛',
      at: new Date().toISOString(),
    },
    archivedAt: new Date().toISOString(),
  },
]

export type CastrationAlertType = 'death' | 'disease'

export interface CastrationAlertItem {
  id: string
  type: CastrationAlertType
  title: string
  detail: string
  villageName: string
  /** 模拟推送对象 */
  notifyLevels: ('township' | 'county')[]
  createdAt: string
  /** 24 小时内需提交处置报告 */
  disposalDeadlineHours: 24
}
