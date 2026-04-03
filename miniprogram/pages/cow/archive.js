const { findById, findByEarTag } = require('../../utils/cowStore.js')

const localeLabels = ['中文', 'བོད་ཡིག']

function buildDisplay(cow, bo) {
  if (!cow) return {}
  if (bo) {
    return {
      earTag: cow.earTag,
      breed: cow.breedBo || cow.breed,
      sex: cow.sexBo || cow.sex,
      farmerName: cow.farmerNameBo || cow.farmerName,
      source: cow.sourceBo || cow.source,
      remark: cow.remarkBo || cow.remark || '',
    }
  }
  return {
    earTag: cow.earTag,
    breed: cow.breed,
    sex: cow.sex,
    farmerName: cow.farmerName,
    source: cow.source,
    remark: cow.remark || '',
  }
}

Page({
  data: {
    cow: null,
    display: {},
    localeLabels,
    localeIndex: 0,
  },

  onLoad(query) {
    const cowId = query.cowId ? decodeURIComponent(query.cowId) : ''
    const earTag = query.earTag ? decodeURIComponent(query.earTag) : ''
    let cow = null
    if (cowId) cow = findById(cowId)
    if (!cow && earTag) cow = findByEarTag(earTag)
    const localeIndex = 0
    const display = buildDisplay(cow, localeIndex === 1)
    this.setData({ cow, display, localeIndex })
  },

  onLocaleChange(e) {
    const localeIndex = Number(e.detail.value) || 0
    const { cow } = this.data
    const display = buildDisplay(cow, localeIndex === 1)
    this.setData({ localeIndex, display })
  },
})
