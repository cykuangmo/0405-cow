import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'cow-trace-archive-v1'

/** 用户可维护的溯源扩展字段 */
export interface TraceExtraField {
  id: string
  label: string
  value: string
}

export type TraceFlowStatus = '正常' | '待核验' | '核验异常' | '已归档'

export interface TraceChangelogEntry {
  id: string
  at: string
  operator: string
  action: string
  statusBefore?: TraceFlowStatus
  statusAfter?: TraceFlowStatus
  /** 人类可读明细，如「新增：免疫批次 = xxx」 */
  details: string[]
}

export interface TraceArchiveRecord {
  extraFields: TraceExtraField[]
  changelog: TraceChangelogEntry[]
  traceStatus: TraceFlowStatus
}

function genId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function loadAll(): Record<string, TraceArchiveRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, TraceArchiveRecord>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function persistAll(data: Record<string, TraceArchiveRecord>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    /* ignore */
  }
}

function defaultRecord(): TraceArchiveRecord {
  return {
    extraFields: [],
    changelog: [],
    traceStatus: '正常',
  }
}

function diffExtraFields(prev: TraceExtraField[], next: TraceExtraField[]): string[] {
  const lines: string[] = []
  const prevMap = new Map(prev.map((f) => [f.id, f]))
  const nextMap = new Map(next.map((f) => [f.id, f]))

  for (const [id, oldF] of prevMap) {
    if (!nextMap.has(id)) {
      lines.push(`删除扩展项：${oldF.label}（原值：${oldF.value || '—'}）`)
    }
  }
  for (const [id, newF] of nextMap) {
    const oldF = prevMap.get(id)
    if (!oldF) {
      lines.push(`新增扩展项：${newF.label} = ${newF.value || '（空）'}`)
      continue
    }
    if (oldF.label !== newF.label) {
      lines.push(`字段名「${oldF.label}」更名为「${newF.label}」`)
    }
    if (oldF.value !== newF.value) {
      lines.push(`「${newF.label}」：${oldF.value || '—'} → ${newF.value || '—'}`)
    }
  }
  return lines
}

export const useTraceCowArchiveStore = defineStore('traceCowArchive', () => {
  const records = ref<Record<string, TraceArchiveRecord>>(loadAll())

  function persist() {
    persistAll(records.value)
  }

  function getRecord(cowId: string): TraceArchiveRecord {
    let r = records.value[cowId]
    if (!r) {
      r = defaultRecord()
      records.value = { ...records.value, [cowId]: r }
      persist()
    }
    return r
  }

  function saveExtraFields(cowId: string, nextFields: TraceExtraField[], operator = '系统用户') {
    const rec = getRecord(cowId)
    const prev = rec.extraFields.map((f) => ({ ...f }))
    const details = diffExtraFields(prev, nextFields)
    rec.extraFields = nextFields.map((f) => ({ ...f }))
    if (details.length > 0) {
      rec.changelog.unshift({
        id: genId('log'),
        at: new Date().toISOString(),
        operator,
        action: '保存扩展字段',
        statusAfter: rec.traceStatus,
        details,
      })
    }
    records.value = { ...records.value, [cowId]: { ...rec } }
    persist()
    return details.length
  }

  function setTraceStatus(cowId: string, status: TraceFlowStatus, operator = '系统用户') {
    const rec = getRecord(cowId)
    if (rec.traceStatus === status) return 0
    const before = rec.traceStatus
    rec.traceStatus = status
    rec.changelog.unshift({
      id: genId('log'),
      at: new Date().toISOString(),
      operator,
      action: '状态变更',
      statusBefore: before,
      statusAfter: status,
      details: [`状态：${before} → ${status}`],
    })
    records.value = { ...records.value, [cowId]: { ...rec } }
    persist()
    return 1
  }

  /** 演示：重置单头牛溯源数据 */
  function resetCow(cowId: string) {
    const next = { ...records.value }
    delete next[cowId]
    records.value = next
    persist()
  }

  return {
    records,
    getRecord,
    saveExtraFields,
    setTraceStatus,
    resetCow,
    persist,
  }
})
