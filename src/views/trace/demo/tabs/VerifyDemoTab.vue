<script setup lang="ts">
import { ref } from 'vue'
import {
  NCard,
  NSpace,
  NButton,
  NForm,
  NFormItem,
  NInput,
  NDataTable,
  NIcon,
  NTag,
  NCheckbox,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { CheckmarkDoneOutline, CloudUploadOutline, LayersOutline } from '@vicons/ionicons5'
import { demoVerifyRecords } from '@/mock/trace/demoHub'
import { getTraceCowByCode } from '@/mock/trace/demoHub'

const message = useMessage()
const verifyNote = ref('')
const batchMode = ref(false)

const sample = getTraceCowByCode('5401022026000001')

const cols: DataTableColumns<(typeof demoVerifyRecords)[0]> = [
  { type: 'selection' as const, disabled: () => !batchMode.value },
  { title: '核验点', key: 'spot', width: 130 },
  { title: '耳标号', key: 'earTag', width: 150, ellipsis: { tooltip: true } },
  { title: '结果', key: 'result', width: 88 },
  { title: '时间', key: 'time', width: 140 },
  { title: '批次', key: 'batch', width: 120 },
]

function submitVerify() {
  message.success('核验结果已记录（演示）。照片未实际上传。')
}

function showBatch() {
  batchMode.value = true
  message.info('已切换批量核验展示：可勾选多行（演示，无提交）。')
}
</script>

<template>
  <div class="verify-demo">
    <NCard title="现场核验（演示）" size="small" class="block">
      <p class="muted">模拟扫码后展示奶牛信息；核验结果与照片区域仅为样式。</p>
      <div v-if="sample" class="info-box">
        <div class="row"><span class="k">耳标</span>{{ sample.code }}</div>
        <div class="row"><span class="k">品种</span>{{ sample.breed }}</div>
        <div class="row"><span class="k">养殖户</span>{{ sample.farmer }}</div>
        <div class="row"><span class="k">区划</span>{{ sample.township }} · {{ sample.village }}</div>
      </div>
      <NForm label-placement="top">
        <NFormItem label="核验结果录入">
          <NInput v-model:value="verifyNote" type="textarea" placeholder="耳标与牛只是否一致、异常情况等" :rows="3" />
        </NFormItem>
      </NForm>
      <div class="upload-fake">
        <NIcon :component="CloudUploadOutline" :size="28" />
        <span>现场照片上传（仅样式，不实际上传）</span>
      </div>
      <NSpace style="margin-top: 12px">
        <NButton type="primary" @click="submitVerify">
          <template #icon>
            <NIcon :component="CheckmarkDoneOutline" />
          </template>
          提交核验结果
        </NButton>
        <NButton @click="showBatch">
          <template #icon>
            <NIcon :component="LayersOutline" />
          </template>
          批量核验展示
        </NButton>
      </NSpace>
      <div v-if="batchMode" class="batch-hint">
        <NCheckbox :checked="true" disabled>已选 2 条（演示）</NCheckbox>
        <NTag size="small" type="info">春防批量核验任务</NTag>
      </div>
    </NCard>

    <NCard title="核验记录（静态表）" size="small" class="block">
      <NDataTable
        :columns="cols"
        :data="demoVerifyRecords"
        :row-key="(r) => r.id"
        size="small"
        :bordered="false"
      />
    </NCard>
  </div>
</template>

<style scoped>
.verify-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.block {
  border-radius: 10px;
}
.muted {
  color: #888;
  font-size: 13px;
  margin: 0 0 12px;
  line-height: 1.5;
}
.info-box {
  padding: 12px 14px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}
.row {
  padding: 4px 0;
  display: flex;
  gap: 12px;
}
.k {
  color: #888;
  width: 56px;
  flex-shrink: 0;
}
.upload-fake {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 100px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  color: #888;
  font-size: 13px;
  background: #fafafa;
}
.batch-hint {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
