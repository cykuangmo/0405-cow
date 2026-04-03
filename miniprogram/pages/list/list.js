const { cows } = require('../../utils/cowStore.js')

Page({
  data: {
    cows: [],
  },

  onLoad() {
    this.setData({ cows })
  },

  onPick(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({
      url: `/pages/cow/archive?cowId=${encodeURIComponent(id)}`,
    })
  },
})
