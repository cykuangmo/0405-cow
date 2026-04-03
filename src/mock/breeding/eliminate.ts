/** 土杂牛淘汰 — 含三级审核 + 实施确认 + 归档（前端演示） */

export type EliminateWorkflowStatus =
  | 'pending_village'
  | 'pending_township'
  | 'pending_county'
  | 'pending_farmer_impl'
  | 'pending_village_verify'
  | 'pending_township_final'
  | 'archived'
  | 'rejected'

export interface AuditNode {
  opinion: string
  /** 演示：签字盖章材料说明或文件名占位 */
  attachmentNote: string
  at?: string
}

export interface EliminateRow {
  id: string
  earTag: string
  farmerName: string
  villageName: string
  townshipName: string
  eliminateDate: string
  reason: string
  handler: string
  remark?: string
  status: EliminateWorkflowStatus
  /** 最近一次驳回原因 */
  rejectReason?: string
  villageReview?: AuditNode
  townshipReview?: AuditNode
  countyFiling?: AuditNode
  farmerImpl?: {
    sitePhotosNote: string
    saleOrHarmlessNote: string
    at?: string
  }
  villageVerify?: AuditNode
  townshipFinal?: AuditNode
  archivedAt?: string
}

function nowIso() {
  return new Date().toISOString()
}

export const mockEliminates: EliminateRow[] = [
  {
    id: 'el-w01',
    earTag: 'NML-2026-0001',
    farmerName: '扎西顿珠',
    villageName: '幸福村',
    townshipName: '南木林镇',
    eliminateDate: '2026-03-05',
    reason: '品种鉴定为土杂牛，纳入淘汰',
    handler: '农户申报',
    status: 'pending_village',
  },
  {
    id: 'el-w02',
    earTag: 'NML-2026-0002',
    farmerName: '次仁旺姆',
    villageName: '幸福村',
    townshipName: '南木林镇',
    eliminateDate: '2026-03-06',
    reason: '农户自愿淘汰',
    handler: '村级代填',
    status: 'pending_township',
    villageReview: {
      opinion: '情况属实，同意上报',
      attachmentNote: '村级审核签字表.pdf',
      at: nowIso(),
    },
  },
  {
    id: 'el-w03',
    earTag: 'NML-2026-0003',
    farmerName: '洛桑平措',
    villageName: '团结村',
    townshipName: '南木林镇',
    eliminateDate: '2026-03-07',
    reason: '防疫检疫不合格',
    handler: '乡镇兽医',
    status: 'pending_county',
    villageReview: {
      opinion: '同意',
      attachmentNote: '村两委会议纪要扫描件.pdf',
      at: nowIso(),
    },
    townshipReview: {
      opinion: '复核通过，建议县级备案',
      attachmentNote: '乡级盖章审批单.pdf',
      at: nowIso(),
    },
  },
  {
    id: 'el-w04',
    earTag: 'NML-2026-0004',
    farmerName: '白玛央金',
    villageName: '艾玛村',
    townshipName: '艾玛乡',
    eliminateDate: '2026-03-08',
    reason: '老龄淘汰',
    handler: '县畜牧站',
    status: 'pending_farmer_impl',
    villageReview: {
      opinion: '初审通过',
      attachmentNote: '村级材料.zip',
      at: nowIso(),
    },
    townshipReview: {
      opinion: '复审通过',
      attachmentNote: '乡级材料.zip',
      at: nowIso(),
    },
    countyFiling: {
      opinion: '予以备案',
      attachmentNote: '县级备案表盖章.pdf',
      at: nowIso(),
    },
  },
  {
    id: 'el-w05',
    earTag: 'NML-2026-0005',
    farmerName: '顿珠次仁',
    villageName: '查卡村',
    townshipName: '艾玛乡',
    eliminateDate: '2026-03-10',
    reason: '项目置换品种',
    handler: '县畜牧站',
    status: 'archived',
    villageReview: {
      opinion: '通过',
      attachmentNote: '村签章.pdf',
      at: nowIso(),
    },
    townshipReview: {
      opinion: '通过',
      attachmentNote: '乡签章.pdf',
      at: nowIso(),
    },
    countyFiling: {
      opinion: '备案',
      attachmentNote: '县备案.pdf',
      at: nowIso(),
    },
    farmerImpl: {
      sitePhotosNote: '现场装车照片1.jpg、无害化坑照片2.jpg',
      saleOrHarmlessNote: '收购凭证 No.20260312-01',
      at: nowIso(),
    },
    villageVerify: {
      opinion: '现场与材料一致',
      attachmentNote: '核验记录表.pdf',
      at: nowIso(),
    },
    townshipFinal: {
      opinion: '确认归档',
      attachmentNote: '乡级确认函.pdf',
      at: nowIso(),
    },
    archivedAt: nowIso(),
  },
]
