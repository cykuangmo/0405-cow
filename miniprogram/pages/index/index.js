const { parseScanResult } = require('../../utils/resolveScan.js')
const { findResolved } = require('../../utils/cowStore.js')

function goArchive(cow) {
  wx.navigateTo({
    url: `/pages/cow/archive?cowId=${encodeURIComponent(cow.id)}`,
  })
}

Page({
  onScan() {
    wx.scanCode({
      onlyFromCamera: false,
      scanType: ['qrCode', 'barCode'],
      success: (res) => {
        const raw = res.result || ''
        const parsed = parseScanResult(raw)
        const cow = findResolved(parsed)
        if (cow) {
          goArchive(cow)
          return
        }
        if (parsed.type === 'empty') {
          wx.showToast({ title: '未识别到内容', icon: 'none' })
          return
        }
        wx.showModal({
          title: '未找到档案',
          content: '请确认二维码为耳标号或后台分享的档案链接。演示数据见「从列表选择」。',
          showCancel: false,
        })
      },
      fail: (err) => {
        if (err.errMsg && err.errMsg.includes('cancel')) return
        wx.showToast({ title: '扫码失败', icon: 'none' })
      },
    })
  },

  goList() {
    wx.navigateTo({ url: '/pages/list/list' })
  },
})
