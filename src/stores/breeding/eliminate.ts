import { defineStore } from 'pinia'
import { ref } from 'vue'
import { mockEliminates, type EliminateRow } from '@/mock/breeding/eliminate'

function clone(data: EliminateRow[]) {
  return JSON.parse(JSON.stringify(data)) as EliminateRow[]
}

function genId() {
  return `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function nowIso() {
  return new Date().toISOString()
}

export const useBreedingEliminateStore = defineStore('breedingEliminate', () => {
  const rows = ref<EliminateRow[]>(clone(mockEliminates))

  function reset() {
    rows.value = clone(mockEliminates)
  }

  function add(payload: Omit<EliminateRow, 'id' | 'status' | 'rejectReason'>) {
    const row: EliminateRow = {
      ...payload,
      id: genId(),
      status: 'pending_village',
    }
    rows.value.push(row)
    return row
  }

  function update(id: string, patch: Partial<Omit<EliminateRow, 'id'>>) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const cur = rows.value[i]!
    if (cur.status === 'archived') return false
    rows.value[i] = { ...cur, ...patch, id }
    return true
  }

  function remove(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    if (rows.value[i]!.status === 'archived') return false
    rows.value.splice(i, 1)
    return true
  }

  /** 村级初审 — 通过 */
  function villagePass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village') return false
    r.villageReview = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_township'
    r.rejectReason = undefined
    rows.value[i] = { ...r }
    return true
  }

  /** 村级初审 — 驳回 */
  function villageReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village') return false
    r.villageReview = { opinion, attachmentNote, at: nowIso() }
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
    r.townshipReview = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_county'
    r.rejectReason = undefined
    rows.value[i] = { ...r }
    return true
  }

  function townshipReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_township') return false
    r.townshipReview = { opinion, attachmentNote, at: nowIso() }
    r.status = 'rejected'
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  function countyPass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_county') return false
    r.countyFiling = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_farmer_impl'
    r.rejectReason = undefined
    rows.value[i] = { ...r }
    return true
  }

  function countyReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_county') return false
    r.countyFiling = { opinion, attachmentNote, at: nowIso() }
    r.status = 'rejected'
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  /** 驳回后重新提交 → 回到村级初审 */
  function resubmitAfterReject(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'rejected') return false
    r.status = 'pending_village'
    r.rejectReason = undefined
    r.villageReview = undefined
    r.townshipReview = undefined
    r.countyFiling = undefined
    rows.value[i] = { ...r }
    return true
  }

  function farmerSubmitImplementation(id: string, sitePhotosNote: string, saleOrHarmlessNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_farmer_impl') return false
    r.farmerImpl = { sitePhotosNote, saleOrHarmlessNote, at: nowIso() }
    r.status = 'pending_village_verify'
    rows.value[i] = { ...r }
    return true
  }

  function villageVerifyPass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village_verify') return false
    r.villageVerify = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_township_final'
    rows.value[i] = { ...r }
    return true
  }

  function villageVerifyReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_village_verify') return false
    r.villageVerify = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_farmer_impl'
    r.farmerImpl = undefined
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  function townshipFinalPass(id: string, opinion: string, attachmentNote: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_township_final') return false
    r.townshipFinal = { opinion, attachmentNote, at: nowIso() }
    r.status = 'archived'
    r.archivedAt = nowIso()
    rows.value[i] = { ...r }
    return true
  }

  function townshipFinalReject(id: string, opinion: string, attachmentNote: string, rejectReason: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.status !== 'pending_township_final') return false
    r.townshipFinal = { opinion, attachmentNote, at: nowIso() }
    r.status = 'pending_farmer_impl'
    r.farmerImpl = undefined
    r.villageVerify = undefined
    r.rejectReason = rejectReason
    rows.value[i] = { ...r }
    return true
  }

  return {
    rows,
    reset,
    add,
    update,
    remove,
    villagePass,
    villageReject,
    townshipPass,
    townshipReject,
    countyPass,
    countyReject,
    resubmitAfterReject,
    farmerSubmitImplementation,
    villageVerifyPass,
    villageVerifyReject,
    townshipFinalPass,
    townshipFinalReject,
  }
})
