<script setup lang="ts">
import { ref } from 'vue'
import { NTabs, NTabPane, NCard } from 'naive-ui'
import EartagDemoTab from './demo/tabs/EartagDemoTab.vue'
import TraceFlowTab from './demo/tabs/TraceFlowTab.vue'
import VerifyDemoTab from './demo/tabs/VerifyDemoTab.vue'
import AlertDemoTab from './demo/tabs/AlertDemoTab.vue'
import CastrationBridgeTab from './demo/tabs/CastrationBridgeTab.vue'

const tab = ref('eartag')
</script>

<template>
  <div class="trace-demo-hub">
    <NCard title="溯源管理综合演示" :bordered="false" class="hub-card">
      <p class="hub-lead">
        耳标生成 → 绑定 → 溯源 → 核验 → 预警 → 去势申请：全流程为前端演示，数据写死；扫码均以点击二维码区域模拟。
      </p>
      <NTabs v-model:value="tab" type="line" animated>
        <NTabPane name="eartag" tab="耳标管理">
          <EartagDemoTab />
        </NTabPane>
        <NTabPane name="trace" tab="溯源管理">
          <TraceFlowTab />
        </NTabPane>
        <NTabPane name="verify" tab="扫码核验">
          <VerifyDemoTab />
        </NTabPane>
        <NTabPane name="alert" tab="异常预警">
          <AlertDemoTab />
        </NTabPane>
        <NTabPane name="castration" tab="去势申请">
          <CastrationBridgeTab />
        </NTabPane>
      </NTabs>
    </NCard>
  </div>
</template>

<style scoped>
.trace-demo-hub {
  padding: 0;
}
.hub-card {
  border-radius: 10px;
}
.hub-lead {
  margin: 0 0 16px;
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}
</style>
