import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

function uid(p: string) {
  return `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export type IssueStatus = '未下发' | '已下发' | '已变更'

export interface TaskIndicator {
  id: string
  year: string
  type: string
  level: string
  region: string
  taskHouseholds: number
  qtyMin: number
  qtyMax: number
  deadline: string
  issueStatus: IssueStatus
  doneQty: number
  changeLogs: { at: string; content: string }[]
}

export type ApplyStatus =
  | '待审核'
  | '审核中'
  | '资格通过'
  | '资格驳回'
  | '待县级备案'

export interface FarmerApply {
  id: string
  name: string
  idCard: string
  village: string
  introQty: number
  cullQty: number
  applyDate: string
  status: ApplyStatus
  locked: boolean
  flow: { time: string; title: string; detail: string }[]
}

export interface PurchaseBatch {
  id: string
  batchNo: string
  orgLevel: string
  supplier: string
  phone: string
  qty: number
  breed: string
  unitPrice: number
  totalAmount: number
}

export interface EntryRecord {
  id: string
  batchId: string
  farmerName: string
  qty: number
  entryDate: string
  acceptStatus: string
  cowArchiveOk: boolean
}

export interface AcceptRecord {
  id: string
  entryId: string
  farmerName: string
  villageLevel: string
  townshipLevel: string
  countyLevel: string
  result: string
}

export type PayoutStatus =
  | '待村级初审'
  | '待乡级复审'
  | '待县农业审核'
  | '待县财政复核'
  | '待兑付'
  | '已兑付'
  | '已驳回'
  | '超时预警'

export interface PayoutRow {
  id: string
  farmerName: string
  batch: string
  amount: number
  bank: string
  account: string
  status: PayoutStatus
  flowNo: string
  paidAt: string
}

export interface AlertItem {
  id: string
  type: string
  level: string
  target: string
  deadline: string
  status: string
}

export interface NoticeRow {
  id: string
  title: string
  ntype: string
  scope: string
  start: string
  end: string
  status: string
  objectionCount: number
  qrDataUrl?: string
}

export const useProjectFlowMockStore = defineStore('projectFlowMock', () => {
  const demoRole = ref<'county' | 'township' | 'village'>('county')

  const indicators = ref<TaskIndicator[]>([
    {
      id: 'ti-1',
      year: '2026',
      type: '奶牛引进',
      level: '村级',
      region: '东郊镇 / 红星村',
      taskHouseholds: 12,
      qtyMin: 10,
      qtyMax: 80,
      deadline: '2026-12-31',
      issueStatus: '已下发',
      doneQty: 32,
      changeLogs: [{ at: '2026-01-10 10:00', content: '初始下达' }],
    },
    {
      id: 'ti-2',
      year: '2026',
      type: '土杂牛淘汰',
      level: '乡镇级',
      region: '西河镇',
      taskHouseholds: 30,
      qtyMin: 20,
      qtyMax: 120,
      deadline: '2026-11-30',
      issueStatus: '未下发',
      doneQty: 0,
      changeLogs: [],
    },
  ])

  const applications = ref<FarmerApply[]>([
    {
      id: 'ap-1',
      name: '扎西顿珠',
      idCard: '540102********1234',
      village: '红星村',
      introQty: 2,
      cullQty: 0,
      applyDate: '2026-02-01',
      status: '资格通过',
      locked: true,
      flow: [
        { time: '2026-02-01 09:00', title: '提交申请', detail: '农户提交' },
        { time: '2026-02-02 10:00', title: '村级初审', detail: '通过' },
        { time: '2026-02-03 11:00', title: '乡级复审', detail: '通过' },
        { time: '2026-02-04 15:00', title: '县级备案', detail: '资格通过' },
      ],
    },
    {
      id: 'ap-2',
      name: '次仁旺姆',
      idCard: '540102********5678',
      village: '团结村',
      introQty: 1,
      cullQty: 1,
      applyDate: '2026-02-10',
      status: '待审核',
      locked: false,
      flow: [{ time: '2026-02-10 08:00', title: '提交申请', detail: '待村级初审' }],
    },
  ])

  const batches = ref<PurchaseBatch[]>([
    {
      id: 'pb-1',
      batchNo: 'CG-2026-001',
      orgLevel: '县级',
      supplier: '××良种中心',
      phone: '13800001111',
      qty: 50,
      breed: '荷斯坦',
      unitPrice: 18500,
      totalAmount: 925000,
    },
  ])

  const entries = ref<EntryRecord[]>([
    {
      id: 'en-1',
      batchId: 'pb-1',
      farmerName: '扎西顿珠',
      qty: 2,
      entryDate: '2026-02-20',
      acceptStatus: '验收合格',
      cowArchiveOk: true,
    },
  ])

  const accepts = ref<AcceptRecord[]>([
    {
      id: 'ac-1',
      entryId: 'en-1',
      farmerName: '扎西顿珠',
      villageLevel: '通过',
      townshipLevel: '通过',
      countyLevel: '通过',
      result: '验收合格',
    },
  ])

  const payouts = ref<PayoutRow[]>([
    {
      id: 'po-1',
      farmerName: '扎西顿珠',
      batch: 'DF-2026-01',
      amount: 16000,
      bank: '农行',
      account: '6228********1234',
      status: '已兑付',
      flowNo: 'BK20260220001',
      paidAt: '2026-02-20',
    },
  ])

  const alerts = ref<AlertItem[]>([
    {
      id: 'al-1',
      type: '进度滞后',
      level: '黄色',
      target: '西河镇',
      deadline: '2026-03-15',
      status: '已销号',
    },
  ])

  const notices = ref<NoticeRow[]>([
    {
      id: 'no-1',
      title: '2026年奶牛引进补贴公示（第一批）',
      ntype: '资格公示',
      scope: '全县',
      start: '2026-02-01',
      end: '2026-02-15',
      status: '公示中',
      objectionCount: 0,
    },
  ])

  /** 当前村级指标上限（红星村取第一条指标） */
  const villageQuotaMax = computed(() => {
    const hit = indicators.value.find((i) => i.region.includes('红星村'))
    return hit?.qtyMax ?? 100
  })

  const acceptancePassedFarmers = computed(() => {
    const set = new Set<string>()
    for (const e of entries.value) {
      if (e.acceptStatus === '验收合格') set.add(e.farmerName)
    }
    return set
  })

  function addIndicator(row: Omit<TaskIndicator, 'id' | 'doneQty' | 'changeLogs'>) {
    indicators.value.push({
      ...row,
      id: uid('ti'),
      doneQty: 0,
      changeLogs: [{ at: new Date().toLocaleString('zh-CN'), content: '新增指标' }],
    })
  }

  function batchIssue(ids: string[], _target: string) {
    for (const id of ids) {
      const r = indicators.value.find((x) => x.id === id)
      if (r && r.issueStatus === '未下发') {
        r.issueStatus = '已下发'
        r.changeLogs.unshift({
          at: new Date().toLocaleString('zh-CN'),
          content: '批量下发',
        })
      }
    }
  }

  function changeIndicator(id: string, patch: Partial<TaskIndicator>, reason: string) {
    const r = indicators.value.find((x) => x.id === id)
    if (!r) return
    Object.assign(r, patch)
    r.issueStatus = '已变更'
    r.changeLogs.unshift({
      at: new Date().toLocaleString('zh-CN'),
      content: `变更：${reason}`,
    })
  }

  function addApplication(row: Omit<FarmerApply, 'id' | 'flow' | 'locked'>) {
    applications.value.push({
      ...row,
      id: uid('ap'),
      locked: false,
      flow: [{ time: new Date().toLocaleString('zh-CN'), title: '提交申请', detail: '待村级初审' }],
    })
  }

  function updateApplication(id: string, patch: Partial<FarmerApply>) {
    const i = applications.value.findIndex((x) => x.id === id)
    if (i < 0) return
    applications.value[i] = { ...applications.value[i]!, ...patch }
  }

  function addBatch(row: Omit<PurchaseBatch, 'id'>) {
    batches.value.push({ ...row, id: uid('pb') })
  }

  function addEntry(row: Omit<EntryRecord, 'id'>) {
    const id = uid('en')
    entries.value.push({ ...row, id })
    return id
  }

  function addAcceptRow(row: Omit<AcceptRecord, 'id'>) {
    const id = uid('ac')
    accepts.value.push({ ...row, id })
    return id
  }

  function updateEntry(id: string, patch: Partial<EntryRecord>) {
    const r = entries.value.find((x) => x.id === id)
    if (r) Object.assign(r, patch)
  }

  function updateAccept(id: string, patch: Partial<AcceptRecord>) {
    const r = accepts.value.find((x) => x.id === id)
    if (r) Object.assign(r, patch)
  }

  function addPayout(row: Omit<PayoutRow, 'id'>) {
    payouts.value.push({ ...row, id: uid('po') })
  }

  function updatePayout(id: string, patch: Partial<PayoutRow>) {
    const r = payouts.value.find((x) => x.id === id)
    if (r) Object.assign(r, patch)
  }

  function addNotice(row: Omit<NoticeRow, 'id'>) {
    const id = uid('no')
    notices.value.push({ ...row, id })
    return id
  }

  function updateNotice(id: string, patch: Partial<NoticeRow>) {
    const r = notices.value.find((x) => x.id === id)
    if (r) Object.assign(r, patch)
  }

  function addAlert(row: Omit<AlertItem, 'id'>) {
    alerts.value.push({ ...row, id: uid('al') })
  }

  function resolveAlert(id: string) {
    const r = alerts.value.find((x) => x.id === id)
    if (r) r.status = '已销号'
  }

  const threshold = ref({ lag: 50, days: 30 })

  /** 与「权限视角」联动后的列表（县级看全局，乡镇/村逐级收窄） */
  const indicatorsView = computed(() => {
    const r = demoRole.value
    if (r === 'county') return indicators.value
    if (r === 'township') return indicators.value.filter((i) => i.level === '乡镇级')
    return indicators.value.filter((i) => i.level === '村级')
  })

  const applicationsView = computed(() => {
    if (demoRole.value === 'village') {
      return applications.value.filter((a) => a.village === '红星村')
    }
    return applications.value
  })

  const entriesView = computed(() => {
    if (demoRole.value === 'village') {
      return entries.value.filter((e) => e.farmerName === '扎西顿珠')
    }
    return entries.value
  })

  const acceptsView = computed(() => {
    const ids = new Set(entriesView.value.map((e) => e.id))
    return accepts.value.filter((a) => ids.has(a.entryId))
  })

  const alertsView = computed(() => {
    const r = demoRole.value
    if (r === 'county') return alerts.value
    if (r === 'township') {
      return alerts.value.filter(
        (a) => a.target.includes('镇') || a.target.includes('乡') || a.target.includes('街道'),
      )
    }
    return []
  })

  const payoutsView = computed(() => {
    if (demoRole.value === 'village') {
      return payouts.value.filter((p) => p.farmerName === '扎西顿珠')
    }
    return payouts.value
  })

  return {
    demoRole,
    indicators,
    indicatorsView,
    applications,
    applicationsView,
    batches,
    entries,
    entriesView,
    accepts,
    acceptsView,
    payouts,
    payoutsView,
    alerts,
    alertsView,
    notices,
    threshold,
    villageQuotaMax,
    acceptancePassedFarmers,
    addIndicator,
    batchIssue,
    changeIndicator,
    addApplication,
    updateApplication,
    addBatch,
    addEntry,
    updateEntry,
    updateAccept,
    addAcceptRow,
    addPayout,
    updatePayout,
    addNotice,
    updateNotice,
    addAlert,
    resolveAlert,
  }
})
