/** 溯源综合 Demo：前端写死的模拟数据 */

export const EARTAG_ENCODING_RULE =
  '6位行政区划代码 + 4位年份 + 6位顺序号（共16位），全局唯一。示例区划：540102（演示用）。'

/** 模拟全局唯一耳标编号（与奶牛档案演示数据风格一致） */
export const DEMO_EARTAG_FULL_CODES = [
  '5401022026000001',
  '5401022026000002',
  '5401022026000003',
  '5401022026000004',
  '5401022026000005',
] as const

export type DemoEartagCode = (typeof DEMO_EARTAG_FULL_CODES)[number]

export interface TraceCowPublic {
  code: DemoEartagCode
  /** 展示用短耳标 */
  displayEarTag: string
  breed: string
  township: string
  village: string
  farmer: string
  immunityLines: string[]
}

export interface TraceCowFull extends TraceCowPublic {
  cowNo: string
  birthDate: string
  archiveStatus: '在养' | '淘汰' | '死亡'
  archived: boolean
  fundSummary: string
  treatmentLines: string[]
  attachNote: string
}

const traceCows: Record<DemoEartagCode, TraceCowFull> = {
  '5401022026000001': {
    code: '5401022026000001',
    displayEarTag: 'NML-2026-0001',
    breed: '荷斯坦',
    township: '东郊镇',
    village: '红星村',
    farmer: '扎西顿珠',
    immunityLines: ['口蹄疫 O型 2025-11-02', '布鲁氏菌病 2025-09-15', '牛结节性皮肤病 2026-01-08'],
    cowNo: 'CW-2026-001',
    birthDate: '2023-04-12',
    archiveStatus: '在养',
    archived: false,
    fundSummary: '良种补贴累计 2,400 元；饲草料补贴 1,200 元（演示）',
    treatmentLines: ['2026-01-10 常规体检，体温正常', '2025-12-05 左后蹄修整'],
    attachNote: '附件区为静态示意（免疫证、现场照片等）',
  },
  '5401022026000002': {
    code: '5401022026000002',
    displayEarTag: 'NML-2026-0002',
    breed: '娟姗牛',
    township: '西河镇',
    village: '团结村',
    farmer: '次仁旺姆',
    immunityLines: ['口蹄疫 O型 2025-10-20', '炭疽 2025-08-01'],
    cowNo: 'CW-2026-002',
    birthDate: '2022-11-03',
    archiveStatus: '淘汰',
    archived: true,
    fundSummary: '历史兑付已结清；淘汰后资金兑付已暂停（演示）',
    treatmentLines: ['2025-11-01 乳腺炎治疗 7 天疗程'],
    attachNote: '淘汰档案扫描件（演示静态图位）',
  },
  '5401022026000003': {
    code: '5401022026000003',
    displayEarTag: 'NML-2026-0003',
    breed: '荷斯坦',
    township: '东郊镇',
    village: '前进村',
    farmer: '洛桑平措',
    immunityLines: ['口蹄疫 O型 2026-02-01'],
    cowNo: 'CW-2026-003',
    birthDate: '2024-01-20',
    archiveStatus: '在养',
    archived: false,
    fundSummary: '良种补贴 800 元（演示）',
    treatmentLines: [],
    attachNote: '',
  },
  '5401022026000004': {
    code: '5401022026000004',
    displayEarTag: 'NML-2026-0004',
    breed: '西门塔尔',
    township: '北坝乡',
    village: '和平村',
    farmer: '白玛央金',
    immunityLines: ['口蹄疫 O型 2025-12-12', '牛结节性皮肤病 2026-01-20'],
    cowNo: 'CW-2026-004',
    birthDate: '2021-06-08',
    archiveStatus: '死亡',
    archived: true,
    fundSummary: '死亡后档案锁定，资金兑付暂停（演示）',
    treatmentLines: ['2026-02-28 临床记录已归档'],
    attachNote: '死亡报告、无害化处理记录（演示）',
  },
  '5401022026000005': {
    code: '5401022026000005',
    displayEarTag: 'NML-2026-0005',
    breed: '荷斯坦',
    township: '西河镇',
    village: '红旗村',
    farmer: '顿珠次仁',
    immunityLines: ['口蹄疫 O型 2026-01-15'],
    cowNo: 'CW-2026-005',
    birthDate: '2023-09-01',
    archiveStatus: '在养',
    archived: false,
    fundSummary: '补贴正常（演示）',
    treatmentLines: ['2026-03-01 驱虫记录'],
    attachNote: '',
  },
}

export function getTraceCowByCode(code: string): TraceCowFull | null {
  if (code in traceCows) return traceCows[code as DemoEartagCode]
  return null
}

export function listDemoTraceCows(): TraceCowFull[] {
  return DEMO_EARTAG_FULL_CODES.map((c) => traceCows[c])
}

/** 出入库台账（静态） */
export const demoStockLedger = [
  { id: '1', batch: 'CG-2026-001', level: '县级入库', qty: 5000, vendor: '××畜标厂', date: '2026-01-05', balance: 5000 },
  { id: '2', batch: 'FF-2026-001', level: '乡镇领用', qty: -800, vendor: '—', date: '2026-01-12', balance: 4200 },
  { id: '3', batch: 'FF-2026-002', level: '村级发放', qty: -120, vendor: '—', date: '2026-01-18', balance: 4080 },
  { id: '4', batch: 'BD-2026-001', level: '绑定扣减', qty: -45, vendor: '—', date: '2026-02-01', balance: 4035 },
]

/** 核验记录（静态） */
export const demoVerifyRecords = [
  { id: 'V1', earTag: '5401022026000001', spot: '红星村检疫点', result: '一致', time: '2026-03-10 09:20', batch: '批量核验-春防' },
  { id: 'V2', earTag: '5401022026000003', spot: '前进村路口', result: '待复核', time: '2026-03-10 10:05', batch: '—' },
  { id: 'V3', earTag: '5401022026000002', spot: '团结村合作社', result: '一致', time: '2026-03-09 15:40', batch: '批量核验-春防' },
]

/** 处置工单（静态） */
export const demoWorkOrders = [
  {
    id: 'WO-001',
    type: '异常扫码',
    level: '县级',
    stage: '核查中',
    createdAt: '2026-03-10 08:00',
    nodes: '预警 → 乡级核查 → 县级处置 → 归档',
  },
  {
    id: 'WO-002',
    type: '信息不一致',
    level: '乡级',
    stage: '已归档',
    createdAt: '2026-03-01 14:30',
    nodes: '预警 → 现场核验 → 档案修正 → 归档',
  },
]
