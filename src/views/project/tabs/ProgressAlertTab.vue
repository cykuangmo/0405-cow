<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  ElButton,
  ElSpace,
  ElTable,
  ElTableColumn,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElOption,
  ElDialog,
  ElUpload,
  ElMessage,
} from 'element-plus'
import VChart from 'vue-echarts'
import '@/composables/registerEcharts'
import { useProjectFlowMockStore, type AlertItem } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { threshold, alertsView } = storeToRefs(store)

const barOption = computed(() => ({
  tooltip: {},
  xAxis: { type: 'category', data: ['东郊镇', '西河镇', '北坝乡', '南木林镇'] },
  yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
  series: [{ type: 'bar', data: [72, 45, 68, 81], name: '完成率' }],
}))

const lineOption = computed(() => ({
  tooltip: {},
  xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [20, 35, 48, 55], name: '累计进度' }],
}))

const pieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: '62%',
      data: [
        { value: 45, name: '已完成' },
        { value: 25, name: '进行中' },
        { value: 10, name: '未启动' },
      ],
    },
  ],
}))

const stats = ref([
  { area: '全县', apply: 120, passRate: '92%', qty: '320头', payout: '78%' },
  { area: '东郊镇', apply: 40, passRate: '95%', qty: '110头', payout: '82%' },
  { area: '红星村', apply: 12, passRate: '100%', qty: '32头', payout: '90%' },
])

const threshVisible = ref(false)
const threshForm = ref({ lag: 50, days: 30 })

function openThresh() {
  threshForm.value = { ...threshold.value }
  threshVisible.value = true
}

function saveThresh() {
  threshold.value.lag = threshForm.value.lag
  threshold.value.days = threshForm.value.days
  store.addAlert({
    type: '阈值更新',
    level: '蓝色',
    target: '全县',
    deadline: new Date().toISOString().slice(0, 10),
    status: '待处置',
  })
  ElMessage.success('阈值已生效，预警列表已更新')
  threshVisible.value = false
}

const feedbackVisible = ref(false)
const feedbackRow = ref<AlertItem | null>(null)
const feedbackText = ref('')

function openFeedback(row: AlertItem) {
  feedbackRow.value = row
  feedbackText.value = ''
  feedbackVisible.value = true
}

function submitFeedback() {
  if (feedbackRow.value) store.resolveAlert(feedbackRow.value.id)
  ElMessage.success('已销号')
  feedbackVisible.value = false
}

const reportVisible = ref(false)
const reportPeriod = ref('月')
const reportFmt = ref('Excel')

function exportReport() {
  downloadCsv(
    `进度报告_${reportPeriod.value}`,
    ['指标', '数值'],
    [
      ['周期', reportPeriod.value],
      ['格式', reportFmt.value],
      ['模拟完成率', '68%'],
    ],
  )
  ElMessage.success('已导出')
}
</script>

<template>
  <div class="tab-pane-inner">
    <ElSpace wrap class="toolbar">
      <ElButton type="primary" @click="openThresh">设置预警阈值</ElButton>
      <ElButton @click="reportVisible = true">生成进度报告</ElButton>
      <ElButton @click="exportReport">导出报告</ElButton>
    </ElSpace>

    <div class="charts">
      <div class="chart-box">
        <div class="chart-hit" @click="ElMessage.info('钻取：乡镇详情')">
          <VChart :option="barOption" autoresize class="chart" />
        </div>
      </div>
      <div class="chart-box">
        <VChart :option="lineOption" autoresize class="chart" />
      </div>
      <div class="chart-box chart-box--pie">
        <VChart :option="pieOption" autoresize class="chart" />
      </div>
    </div>

    <h4 class="section-title">县/乡/村进度</h4>
    <ElTable :data="stats" border size="small">
      <ElTableColumn prop="area" label="区域" width="100" />
      <ElTableColumn prop="apply" label="申请户数" width="100" />
      <ElTableColumn prop="passRate" label="审核通过率" width="110" />
      <ElTableColumn prop="qty" label="引进/淘汰数量" width="130" />
      <ElTableColumn prop="payout" label="兑付完成率" width="110" />
    </ElTable>

    <h4 class="section-title">预警列表</h4>
    <ElTable :data="alertsView" border size="small">
      <ElTableColumn prop="type" label="预警类型" width="120" />
      <ElTableColumn prop="level" label="级别" width="80" />
      <ElTableColumn prop="target" label="对象" width="120" />
      <ElTableColumn prop="deadline" label="整改时限" width="110" />
      <ElTableColumn prop="status" label="状态" width="88" />
      <ElTableColumn label="操作" width="100">
        <template #default="{ row }">
          <ElButton v-if="row.status === '待处置'" link type="primary" @click="openFeedback(row)">
            整改反馈
          </ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElDialog v-model="threshVisible" title="预警阈值" width="400px">
      <ElForm label-width="140px">
        <ElFormItem label="进度滞后阈值(%)">
          <ElInputNumber v-model="threshForm.lag" :min="0" :max="100" />
        </ElFormItem>
        <ElFormItem label="超时预警(天)">
          <ElInputNumber v-model="threshForm.days" :min="1" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="threshVisible = false">取消</ElButton>
        <ElButton type="primary" @click="saveThresh">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="feedbackVisible" title="整改反馈" width="440px">
      <ElForm label-width="100px">
        <ElFormItem label="整改反馈">
          <ElInput v-model="feedbackText" type="textarea" :rows="3" />
        </ElFormItem>
        <ElFormItem label="佐证材料">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="feedbackVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitFeedback">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="reportVisible" title="进度报告" width="400px">
      <ElForm label-width="100px">
        <ElFormItem label="报告周期">
          <ElSelect v-model="reportPeriod" style="width: 100%">
            <ElOption label="日" value="日" />
            <ElOption label="周" value="周" />
            <ElOption label="月" value="月" />
            <ElOption label="季度" value="季度" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="导出格式">
          <ElSelect v-model="reportFmt" style="width: 100%">
            <ElOption label="Word" value="Word" />
            <ElOption label="Excel" value="Excel" />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="reportVisible = false">关闭</ElButton>
        <ElButton type="primary" @click="exportReport">生成并导出</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped>
.toolbar {
  margin-bottom: 12px;
}
.charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.chart-box {
  min-height: 220px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 8px;
}
.chart-hit {
  cursor: pointer;
}
.chart {
  height: 220px;
  width: 100%;
}
.section-title {
  margin: 16px 0 8px;
  font-size: 14px;
}
</style>
