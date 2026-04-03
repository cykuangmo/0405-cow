import { defineStore } from 'pinia'
import { ref } from 'vue'
import { mockImmunityPlans, type ImmunityPlanRow } from '@/mock/breeding/immunity-plan'

function clone(data: ImmunityPlanRow[]) {
  return JSON.parse(JSON.stringify(data)) as ImmunityPlanRow[]
}

function genId() {
  return `ip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export const useBreedingImmunityPlanStore = defineStore('breedingImmunityPlan', () => {
  const rows = ref<ImmunityPlanRow[]>(clone(mockImmunityPlans))

  function reset() {
    rows.value = clone(mockImmunityPlans)
  }

  function add(payload: Omit<ImmunityPlanRow, 'id' | 'issued' | 'issueDate'>) {
    const row: ImmunityPlanRow = {
      ...payload,
      id: genId(),
      issued: false,
    }
    rows.value.push(row)
    return row
  }

  function update(id: string, patch: Partial<Omit<ImmunityPlanRow, 'id'>>) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    rows.value[i] = { ...rows.value[i]!, ...patch, id }
    return true
  }

  function remove(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    rows.value.splice(i, 1)
    return true
  }

  function issue(id: string) {
    const i = rows.value.findIndex((r) => r.id === id)
    if (i < 0) return false
    const r = rows.value[i]!
    if (r.issued) return false
    r.issued = true
    r.issueDate = new Date().toISOString().slice(0, 10)
    rows.value[i] = { ...r }
    return true
  }

  return { rows, reset, add, update, remove, issue }
})
