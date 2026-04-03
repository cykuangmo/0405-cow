import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { mockRegionTree, type RegionRow } from '@/mock/base/region'

function cloneTree(data: RegionRow[]): RegionRow[] {
  return JSON.parse(JSON.stringify(data)) as RegionRow[]
}

type NodeLocation = { node: RegionRow; parent: RegionRow | null; list: RegionRow[]; index: number }

function findLocation(rows: RegionRow[], id: string, parent: RegionRow | null = null): NodeLocation | null {
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!
    if (row.id === id) return { node: row, parent, list: rows, index: i }
    if (row.children?.length) {
      const hit = findLocation(row.children, id, row)
      if (hit) return hit
    }
  }
  return null
}

export type VillageMeta = {
  villageId: string
  villageName: string
  townshipName: string
  villageNameBo?: string
  townshipNameBo?: string
}

/** 村民小组下拉项（value 为 groupId，唯一） */
export type DivisionSelectOption = {
  value: string
  label: string
  villageId: string
  villageName: string
  townshipName: string
  groupName: string
  villageNameBo?: string
  townshipNameBo?: string
  groupNameBo?: string
}

/** 收集节点下所有行政村 id */
function collectVillageIdsUnder(node: RegionRow): string[] {
  if (node.type === 'village') return [node.id]
  const ids: string[] = []
  for (const ch of node.children ?? []) {
    ids.push(...collectVillageIdsUnder(ch))
  }
  return ids
}

export const useBaseRegionStore = defineStore('baseRegion', () => {
  const tree = ref<RegionRow[]>(cloneTree(mockRegionTree))

  const townshipCount = computed(() => tree.value.length)

  const villageCount = computed(() => {
    let n = 0
    for (const tw of tree.value) {
      for (const ch of tw.children ?? []) {
        if (ch.type === 'village') n++
      }
    }
    return n
  })

  const townships = computed(() => tree.value)

  function reset() {
    tree.value = cloneTree(mockRegionTree)
  }

  function findNode(id: string) {
    return findLocation(tree.value, id)
  }

  function updateNode(
    id: string,
    patch: Partial<Pick<RegionRow, 'name' | 'code' | 'contact' | 'nameBo'>>,
  ) {
    const loc = findNode(id)
    if (!loc) return false
    const n = loc.node
    if (patch.name !== undefined) n.name = patch.name.trim()
    if (patch.code !== undefined) n.code = patch.code.trim()
    if (patch.contact !== undefined) n.contact = patch.contact?.trim()
    if (patch.nameBo !== undefined) n.nameBo = patch.nameBo?.trim()
    return true
  }

  function getVillageIdsUnder(id: string): string[] {
    const loc = findNode(id)
    if (!loc) return []
    const n = loc.node
    if (n.type === 'group') {
      const p = loc.parent
      return p?.type === 'village' ? [p.id] : []
    }
    if (n.type === 'village') return [n.id]
    return collectVillageIdsUnder(n)
  }

  function removeNode(id: string): boolean {
    const loc = findNode(id)
    if (!loc) return false
    loc.list.splice(loc.index, 1)
    return true
  }

  function listVillagesMeta(): VillageMeta[] {
    const out: VillageMeta[] = []
    for (const tw of tree.value) {
      if (tw.type !== 'township') continue
      for (const v of tw.children ?? []) {
        if (v.type === 'village')
          out.push({
            villageId: v.id,
            villageName: v.name,
            townshipName: tw.name,
            villageNameBo: v.nameBo,
            townshipNameBo: tw.nameBo,
          })
      }
    }
    return out
  }

  function listDivisionSelectOptions(): DivisionSelectOption[] {
    const out: DivisionSelectOption[] = []
    for (const tw of tree.value) {
      if (tw.type !== 'township') continue
      for (const vl of tw.children ?? []) {
        if (vl.type !== 'village') continue
        for (const g of vl.children ?? []) {
          if (g.type !== 'group') continue
          out.push({
            value: g.id,
            label: `${tw.name} / ${vl.name} / ${g.name}`,
            villageId: vl.id,
            villageName: vl.name,
            townshipName: tw.name,
            groupName: g.name,
            villageNameBo: vl.nameBo,
            townshipNameBo: tw.nameBo,
            groupNameBo: g.nameBo,
          })
        }
      }
    }
    return out
  }

  function resolveDivisionByGroupId(groupId: string): Omit<DivisionSelectOption, 'value' | 'label'> | null {
    const hit = listDivisionSelectOptions().find((o) => o.value === groupId)
    if (!hit) return null
    const { value: _v, label: _l, ...rest } = hit
    return rest
  }

  return {
    tree,
    townships,
    townshipCount,
    villageCount,
    reset,
    findNode,
    updateNode,
    getVillageIdsUnder,
    removeNode,
    listVillagesMeta,
    listDivisionSelectOptions,
    resolveDivisionByGroupId,
  }
})
