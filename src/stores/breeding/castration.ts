import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  mockCastrations,
  mockOfficerPerformance,
  type CastrationRow,
  type CastrationImplementation,
  type CastrationAlertItem,
  type CastrationAlertType,
} from '@/mock/breeding/castration'

function clone(data: CastrationRow[]) {
  return JSON.parse(JSON.stringify(data)) as CastrationRow[]
}

function genId() {
  return `cs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function nowIso() {
  return new Date().toISOString()
}

export const useBreedingCastrationStore = defineStore('breedingCastration', () => {
  const rows = ref<CastrationRow[]>(clone(mockCastrations))
  const alerts = ref<CastrationAlertItem[]>([])

  const officerPerformance = mockOfficerPerformance

  const stats = computed(() => {
    const list = rows.value
    const total = list.length
    const archived = list.filter((r) => r.status === 'archived').length
    const completionRate = total ? Math.round((archived / total) * 100) : 0
    return { total, archived, completionRate }
  })

  function reset() {
    rows.value = clone(mockCastrations)
    alerts.value = []
  }

  function addApplication(
    payload: Omit<CastrationRow, 'id' | 'status' | 'villageAudit' | 'townshipAudit' | 'implementation' | 'archivedAt' | 'rejectReason'>,
  ) {
    const row: CastrationRow = {
      ...payload,
      id: genId(),
      status: 'pending_village',
    }
    rows.value.push(row)
    return row
  }

  function villagePass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village') return false
    r.villageAudit = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_township'
    r.rejectReason = undefined
    rows.value[i] = { ...r }
    return true
  }

  function villageReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village') return false
    r.villageAudit = { opinion, attachmentNote, at: nowIso() }
    r.status = 'rejected'
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  function townshipPass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_township') return false
    r.townshipAudit = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_implement'
    r.rejectReason = undefined
    rows.value[i] = { ...r }
    return true
  }

  function townshipReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_township') return false
    r.townshipAudit = { opinion, attachmentNote, at: nowIso() }
    r.status = 'rejected'
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  function resubmit(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'rejected') return false
    r.status = 'pending_village'
    r.rejectReason = undefined
    r.villageAudit = undefined
    r.townshipAudit = undefined
    rows.value[i] = { ...r }
    return true
  }

  function submitImplementation(id: string, impl: Omit<CastrationImplementation, 'at'>) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_implement') return false
    r.implementation = { ...impl, at: nowIso() }
    r.status = 'archived'
    r.archivedAt = nowIso()
    rows.value[i] = { ...r }
    return true
  }

  function remove(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    if (rows.value[i]!.status === 'archived') return false
    rows.value.splice(i, 1)
    return true
  }

  function triggerDemoAlert(type: CastrationAlertType) {
    const id = `alt-${Date.now().toString(36)}`
    const item: CastrationAlertItem =
      type === 'death'
        ? {
            id,
            type: 'death',
            title: '异常：牛只死亡报告（演示）',
            detail: '某户存栏公牛突发死亡，已现场拍照封存，请逐级上报。',
            villageName: '幸福村',
            notifyLevels: ['township', 'county'],
            createdAt: nowIso(),
            disposalDeadlineHours: 24,
          }
        : {
            id,
            type: 'disease',
            title: '异常：疑似疫病（演示）',
            detail: '发现疑似呼吸道症状，已隔离畜栏，请启动防疫预案。',
            villageName: '艾玛村',
            notifyLevels: ['township', 'county'],
            createdAt: nowIso(),
            disposalDeadlineHours: 24,
          }
    alerts.value = [item, ...alerts.value]
    return item
  }

  function dismissAlert(id: string) {
    alerts.value = alerts.value.filter((a) => a.id !== id)
  }

  return {
    rows,
    alerts,
    officerPerformance,
    stats,
    reset,
    addApplication,
    villagePass,
    villageReject,
    townshipPass,
    townshipReject,
    resubmit,
    submitImplementation,
    remove,
    triggerDemoAlert,
    dismissAlert,
  }
})
