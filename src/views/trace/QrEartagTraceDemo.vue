<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Download,
  Link,
  Upload,
  WarningFilled,
  View,
  Document,
  Promotion,
  CircleCheck,
} from '@element-plus/icons-vue'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseCowStore } from '@/stores/base/cow'
import {
  DEMO_EARTAG_FULL_CODES,
  EARTAG_ENCODING_RULE,
  demoStockLedger,
  demoVerifyRecords,
  demoWorkOrders,
  listDemoTraceCows,
} from '@/mock/trace/qrEartagElementDemo'
import type { TraceCowFull } from '@/mock/trace/demoHub'

const router = useRouter()
const farmerStore = useBaseFarmerStore()
const cowStore = useBaseCowStore()
const { farmers } = storeToRefs(farmerStore)
const { cows } = storeToRefs(cowStore)

const activeTab = ref('eartag')

/** —— 耳标：出入库 / 绑定 / 补发 —— */
const inboundForm = ref({ batch: '', qty: 2000, vendor: '', date: '' })
const issueForm = ref({ toTown: '东郊镇畜牧站', qty: 400, toVillage: '红星村', qtyV: 80 })
const bindForm = ref({ farmerId: '', cowId: '', earTag: DEMO_EARTAG_FULL_CODES[4] })
const reissueForm = ref({ oldTag: DEMO_EARTAG_FULL_CODES[0], reason: '', status: '待审核' as string })

const farmerOptions = computed(() =>
  farmers.value.slice(0, 10).map((f) => ({
    label: `${f.headName} · ${f.villageName}`,
    value: f.id,
  })),
)
const cowOptions = computed(() =>
  cows.value.slice(0, 12).map((c) => ({
    label: `${c.earTag} · ${c.farmerName}`,
    value: c.id,
  })),
)

function msgDemo(action: string) {
  ElMessage.success(`${action}（演示）：已提示成功，无后端。`)
}

function onInboundSubmit() {
  msgDemo('入库登记')
}

function onIssueSubmit(level: string) {
  msgDemo(`${level}发放`)
}

function onBindSubmit() {
  msgDemo('耳标绑定')
  ElMessage.info('绑定后不可随意解绑（业务说明）。')
}

function onReissueSubmit() {
  msgDemo('补发申请')
}

function auditReissue(pass: boolean) {
  reissueForm.value.status = pass ? '已通过' : '已驳回'
  ElMessage.success(pass ? '审核通过（演示）：原耳标作废示意，历史留存。' : '已驳回（演示）')
}

/** —— 溯源档案：分级 + 归档 —— */
const traceCows = listDemoTraceCows()
const selectedTraceCode = ref<string>(traceCows[0]!.code)
const selectedCow = computed<TraceCowFull | undefined>(() =>
  traceCows.find((c) => c.code === selectedTraceCode.value),
)
const archivePreview = ref(false)

const publicFields = computed(() => {
  const c = selectedCow.value
  if (!c) return []
  return [
    { label: '耳标号（16位）', value: c.code },
    { label: '品种', value: c.breed },
    { label: '乡镇 · 村', value: `${c.township} · ${c.village}` },
    { label: '养殖户', value: c.farmer },
    { label: '免疫（公开）', value: c.immunityLines.join('；') },
  ]
})

const privateExtra = computed(() => {
  const c = selectedCow.value
  if (!c) return []
  const archived = archivePreview.value || c.archived
  return [
    { label: '奶牛编号', value: c.cowNo },
    { label: '出生日期', value: c.birthDate },
    { label: '资金摘要', value: c.fundSummary },
    { label: '诊疗记录', value: c.treatmentLines.join('；') || '—' },
    { label: '档案状态', value: archived ? `已归档（${c.archiveStatus}）` : '在养未归档' },
  ]
})

function openTracePublic() {
  const path = router.resolve({ path: `/trace/public/${selectedTraceCode.value}` }).href
  window.open(path, '_blank')
}

function openTracePrivate() {
  const path = router.resolve({ path: `/trace/private/${selectedTraceCode.value}` }).href
  window.open(path, '_blank')
}

/** —— 二维码生成 —— */
const baseUrl = ref(typeof window !== 'undefined' ? window.location.origin : '')
const qrMode = ref<'trace' | 'custom'>('trace')
const qrEarTag = ref<string>(DEMO_EARTAG_FULL_CODES[0]!)
const customPayload = ref('优质奶牛溯源演示')
const qrDataUrl = ref('')
const encodedLink = ref('')

function fillCurrentOrigin() {
  baseUrl.value = window.location.origin
  ElMessage.success('已填入当前访问地址')
}

const traceUrl = computed(() => {
  const base = baseUrl.value.replace(/\/$/, '')
  if (qrMode.value === 'trace') return `${base}/trace/public/${qrEarTag.value}`
  return customPayload.value.trim() || base
})

watch([baseUrl, qrEarTag, qrMode, customPayload], () => {
  encodedLink.value = traceUrl.value
})

async function generateQr() {
  const text = traceUrl.value
  if (!text) {
    ElMessage.warning('请填写完整链接或内容')
    return
  }
  try {
    encodedLink.value = text
    qrDataUrl.value = await QRCode.toDataURL(text, {
      width: 280,
      margin: 2,
      color: { dark: '#1a1a1a', light: '#ffffff' },
    })
    ElMessage.success('二维码已生成，可用手机扫描测试')
  } catch {
    ElMessage.error('生成失败，请检查内容长度或字符')
  }
}

function downloadQr() {
  if (!qrDataUrl.value) return
  const a = document.createElement('a')
  a.href = qrDataUrl.value
  a.download = `cow-trace-qr-${Date.now()}.png`
  a.click()
}

/** —— 扫码核验 —— */
const verifyCowCode = ref<string>(traceCows[0]!.code)
const verifyCow = computed<TraceCowFull>(() => {
  const hit = traceCows.find((c) => c.code === verifyCowCode.value)
  return hit ?? traceCows[0]!
})
const verifyNote = ref('')
const verifyFileList = ref<{ name: string; url?: string }[]>([])

function onVerifySubmit() {
  ElMessage.success('核验结果已记录（演示），照片未上传。')
}

/** —— 预警闭环 —— */
const alertDialog = ref(false)
const mismatchLocked = ref(true)

function triggerScanAlert() {
  ElMessageBox.alert(
    '检测到作废耳标或异常扫码。请在 24 小时内核查。已模拟推送乡级、县级管理员（无真实推送）。',
    '异常扫码预警（演示）',
    { confirmButtonText: '已知悉', type: 'warning' },
  )
}

function toggleMismatch() {
  mismatchLocked.value = !mismatchLocked.value
  ElMessage.info(mismatchLocked.value ? '已切换为：档案锁定、暂停兑付（演示）' : '异常已解除（演示）')
}

function openWorkOrderDetail() {
  alertDialog.value = true
}
</script>

<template>
  <div class="qr-trace-page">
    <el-card shadow="never" class="qr-trace-page__intro">
      <template #header>
        <span class="qr-trace-page__title">二维码耳标与溯源管理（Element Plus 演示）</span>
      </template>
      <p class="qr-trace-page__lead">
        纯前端 Demo：耳标出入库与绑定补发 → 溯源分级查看与归档 →
        <strong>生成可扫二维码</strong>
        （内容一般为完整 URL，手机扫码打开公开溯源页）→ 扫码核验 → 预警闭环。无真实权限与接口。
      </p>
    </el-card>

    <el-tabs v-model="activeTab" type="border-card" class="qr-trace-page__tabs">
      <!-- 耳标管理 -->
      <el-tab-pane label="耳标管理" name="eartag">
        <el-space direction="vertical" :size="16" fill style="width: 100%">
          <el-card shadow="never">
            <template #header>编码规则</template>
            <p class="muted">{{ EARTAG_ENCODING_RULE }}</p>
            <el-tag v-for="c in DEMO_EARTAG_FULL_CODES" :key="c" class="tag-gap" type="info">{{ c }}</el-tag>
          </el-card>

          <el-card shadow="never">
            <template #header>出入库台账（静态）</template>
            <el-table :data="demoStockLedger" stripe size="small" style="width: 100%">
              <el-table-column prop="batch" label="批次/单号" width="120" />
              <el-table-column prop="level" label="环节" width="110" />
              <el-table-column prop="qty" label="数量变动" width="96" />
              <el-table-column prop="vendor" label="厂家/说明" min-width="120" />
              <el-table-column prop="date" label="日期" width="110" />
              <el-table-column prop="balance" label="结存（演示）" width="100" />
            </el-table>
            <div class="toolbar-gap">
              <el-button type="primary" :icon="Plus" @click="msgDemo('模拟库存扣减')">模拟绑定扣减</el-button>
            </div>
          </el-card>

          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-card shadow="never">
                <template #header>县级采购入库（演示）</template>
                <el-form label-width="100px" size="default">
                  <el-form-item label="采购批次">
                    <el-input v-model="inboundForm.batch" placeholder="CG-2026-001" />
                  </el-form-item>
                  <el-form-item label="数量">
                    <el-input-number v-model="inboundForm.qty" :min="1" style="width: 100%" />
                  </el-form-item>
                  <el-form-item label="厂家">
                    <el-input v-model="inboundForm.vendor" placeholder="耳标厂" />
                  </el-form-item>
                  <el-form-item label="日期">
                    <el-input v-model="inboundForm.date" placeholder="2026-04-01" />
                  </el-form-item>
                </el-form>
                <el-button type="primary" :icon="Document" @click="onInboundSubmit">提交入库</el-button>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-card shadow="never">
                <template #header>逐级发放（县→乡→村）</template>
                <el-form label-width="110px" size="default">
                  <el-form-item label="乡镇领用">
                    <el-input v-model="issueForm.toTown" />
                  </el-form-item>
                  <el-form-item label="数量">
                    <el-input-number v-model="issueForm.qty" :min="1" style="width: 100%" />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :icon="Promotion" @click="onIssueSubmit('乡镇')">乡镇提交</el-button>
                  </el-form-item>
                  <el-divider />
                  <el-form-item label="村级发放">
                    <el-input v-model="issueForm.toVillage" />
                  </el-form-item>
                  <el-form-item label="数量">
                    <el-input-number v-model="issueForm.qtyV" :min="1" style="width: 100%" />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :icon="Promotion" @click="onIssueSubmit('村级')">村级提交</el-button>
                  </el-form-item>
                </el-form>
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-card shadow="never">
                <template #header>耳标绑定</template>
                <el-alert title="绑定后不可随意解绑" type="warning" :closable="false" show-icon class="mb-12" />
                <el-form label-width="100px">
                  <el-form-item label="养殖户">
                    <el-select v-model="bindForm.farmerId" placeholder="下拉模拟数据" clearable filterable style="width: 100%">
                      <el-option v-for="o in farmerOptions" :key="o.value" :label="o.label" :value="o.value" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="奶牛档案">
                    <el-select v-model="bindForm.cowId" placeholder="关联奶牛" clearable filterable style="width: 100%">
                      <el-option v-for="o in cowOptions" :key="o.value" :label="o.label" :value="o.value" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="耳标号">
                    <el-select v-model="bindForm.earTag" style="width: 100%">
                      <el-option v-for="c in DEMO_EARTAG_FULL_CODES" :key="c" :label="c" :value="c" />
                    </el-select>
                  </el-form-item>
                </el-form>
                <el-button type="primary" :icon="Link" @click="onBindSubmit">提交绑定</el-button>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-card shadow="never">
                <template #header>补发申请与审核</template>
                <el-form label-width="100px">
                  <el-form-item label="原耳标">
                    <el-select v-model="reissueForm.oldTag" style="width: 100%">
                      <el-option v-for="c in DEMO_EARTAG_FULL_CODES" :key="c" :label="c" :value="c" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="原因">
                    <el-input v-model="reissueForm.reason" type="textarea" :rows="2" placeholder="遗失/损坏" />
                  </el-form-item>
                </el-form>
                <el-space wrap>
                  <el-button type="primary" :icon="Document" @click="onReissueSubmit">提交申请</el-button>
                  <el-button @click="auditReissue(true)">审核通过</el-button>
                  <el-button @click="auditReissue(false)">驳回</el-button>
                  <el-tag>状态：{{ reissueForm.status }}</el-tag>
                </el-space>
              </el-card>
            </el-col>
          </el-row>
        </el-space>
      </el-tab-pane>

      <!-- 溯源档案 -->
      <el-tab-pane label="溯源档案" name="trace">
        <el-space direction="vertical" :size="16" fill style="width: 100%">
          <el-card shadow="never">
            <template #header>演示牛只与分级展示</template>
            <el-form-item label="选择耳标" label-width="88px" style="margin-bottom: 12px">
              <el-select v-model="selectedTraceCode" filterable style="width: 320px; max-width: 100%">
                <el-option v-for="c in traceCows" :key="c.code" :label="`${c.code} · ${c.farmer}`" :value="c.code" />
              </el-select>
            </el-form-item>
            <el-space wrap>
              <el-button type="primary" :icon="View" @click="openTracePublic">新窗口打开公开溯源页</el-button>
              <el-button :icon="View" @click="openTracePrivate">新窗口打开权限内溯源页</el-button>
            </el-space>
          </el-card>

          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <el-card shadow="never" class="tier-card tier-card--public">
                <template #header>
                  <span>公开扫码可见（无登录）</span>
                </template>
                <el-descriptions :column="1" border size="small">
                  <el-descriptions-item v-for="row in publicFields" :key="row.label" :label="row.label">
                    {{ row.value }}
                  </el-descriptions-item>
                </el-descriptions>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-card shadow="never" class="tier-card tier-card--private">
                <template #header>
                  <span>权限内可见（演示：模拟已登录）</span>
                </template>
                <el-descriptions :column="1" border size="small">
                  <el-descriptions-item v-for="row in privateExtra" :key="row.label" :label="row.label">
                    {{ row.value }}
                  </el-descriptions-item>
                </el-descriptions>
              </el-card>
            </el-col>
          </el-row>

          <el-card shadow="never">
            <template #header>档案归档（演示切换）</template>
            <el-switch v-model="archivePreview" active-text="模拟已归档（淘汰/死亡）" inactive-text="在养展示" />
            <p class="muted mt-8">归档后溯源仍可查历史；不可删除、不可篡改（演示说明）。</p>
          </el-card>
        </el-space>
      </el-tab-pane>

      <!-- 二维码生成 -->
      <el-tab-pane label="二维码生成" name="qrcode">
        <el-row :gutter="20">
          <el-col :xs="24" :md="10">
            <el-card shadow="never">
              <template #header>生成设置</template>
              <el-radio-group v-model="qrMode" class="mb-12">
                <el-radio-button value="trace">溯源公开页链接</el-radio-button>
                <el-radio-button value="custom">自定义文本</el-radio-button>
              </el-radio-group>

              <el-form label-position="top">
                <el-form-item label="扫码后打开的基础地址（须与手机访问一致）">
                  <el-input v-model="baseUrl" placeholder="http://本机IP:5173" clearable>
                    <template #append>
                      <el-button @click="fillCurrentOrigin">当前页</el-button>
                    </template>
                  </el-input>
                </el-form-item>
                <template v-if="qrMode === 'trace'">
                  <el-form-item label="耳标编号（对应 /trace/public/:code）">
                    <el-select v-model="qrEarTag" filterable allow-create default-first-option style="width: 100%">
                      <el-option v-for="c in DEMO_EARTAG_FULL_CODES" :key="c" :label="c" :value="c" />
                    </el-select>
                  </el-form-item>
                </template>
                <template v-else>
                  <el-form-item label="二维码内容（任意文本或完整 URL）">
                    <el-input v-model="customPayload" type="textarea" :rows="3" />
                  </el-form-item>
                </template>
                <el-form-item label="将编码的实际内容">
                  <el-input :model-value="encodedLink || traceUrl" type="textarea" :rows="2" readonly />
                </el-form-item>
              </el-form>
              <el-space wrap>
                <el-button type="primary" size="large" :icon="View" @click="generateQr">生成二维码</el-button>
                <el-button :disabled="!qrDataUrl" :icon="Download" @click="downloadQr">下载 PNG</el-button>
              </el-space>
              <el-alert
                class="mt-16"
                title="手机扫码说明"
                type="info"
                :closable="false"
                description="请确保手机与电脑在同一局域网，且基础地址填写为电脑的内网 IP（如 http://192.168.1.5:5173）。开发服务器已配置 host 0.0.0.0 便于访问。"
              />
            </el-card>
          </el-col>
          <el-col :xs="24" :md="14">
            <el-card shadow="never" class="qr-preview-card">
              <template #header>预览</template>
              <div v-if="qrDataUrl" class="qr-preview">
                <img :src="qrDataUrl" alt="二维码" width="280" height="280" />
                <p class="muted">请使用手机相机或微信扫一扫测试</p>
              </div>
              <el-empty v-else description="点击「生成二维码」后在此显示" />
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- 扫码核验 -->
      <el-tab-pane label="扫码核验" name="verify">
        <el-card shadow="never">
          <template #header>现场核验（演示）</template>
          <el-form-item label="演示牛只" label-width="88px">
            <el-select v-model="verifyCowCode" filterable style="width: 100%; max-width: 400px">
              <el-option v-for="c in traceCows" :key="c.code" :label="`${c.code} · ${c.farmer}`" :value="c.code" />
            </el-select>
          </el-form-item>
          <el-descriptions :column="2" border size="small" class="mb-16">
            <el-descriptions-item label="耳标">{{ verifyCow.code }}</el-descriptions-item>
            <el-descriptions-item label="品种">{{ verifyCow.breed }}</el-descriptions-item>
            <el-descriptions-item label="养殖户">{{ verifyCow.farmer }}</el-descriptions-item>
            <el-descriptions-item label="区划">{{ verifyCow.township }} · {{ verifyCow.village }}</el-descriptions-item>
          </el-descriptions>
          <el-form label-width="100px">
            <el-form-item label="核验结果">
              <el-input v-model="verifyNote" type="textarea" :rows="3" placeholder="耳标与牛只是否一致等" />
            </el-form-item>
            <el-form-item label="现场照片">
              <el-upload
                v-model:file-list="verifyFileList"
                list-type="picture-card"
                :auto-upload="false"
                :limit="1"
                accept="image/*"
              >
                <el-icon><Upload /></el-icon>
              </el-upload>
              <span class="muted">仅样式，不实际上传</span>
            </el-form-item>
          </el-form>
          <el-button type="primary" :icon="CircleCheck" @click="onVerifySubmit">提交核验结果</el-button>

          <el-divider />
          <div class="toolbar-gap">
            <span class="section-label">核验记录（静态）</span>
          </div>
          <el-table :data="demoVerifyRecords" size="small" stripe>
            <el-table-column prop="spot" label="核验点" width="130" />
            <el-table-column prop="earTag" label="耳标号" min-width="140" />
            <el-table-column prop="result" label="结果" width="88" />
            <el-table-column prop="time" label="时间" width="140" />
            <el-table-column prop="batch" label="批次" width="120" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 预警闭环 -->
      <el-tab-pane label="预警闭环" name="alert">
        <el-space direction="vertical" :size="16" fill style="width: 100%">
          <el-card shadow="never">
            <template #header>异常预警（演示）</template>
            <el-space wrap>
              <el-button type="danger" :icon="WarningFilled" plain @click="triggerScanAlert">异常扫码预警</el-button>
              <el-button :icon="WarningFilled" @click="toggleMismatch">
                {{ mismatchLocked ? '模拟解除信息不一致' : '模拟档案锁定' }}
              </el-button>
            </el-space>
            <el-alert
              class="mt-12"
              :title="mismatchLocked ? '档案锁定、暂停资金兑付（演示）' : '异常已解除，兑付恢复（演示）'"
              :type="mismatchLocked ? 'error' : 'success'"
              :closable="false"
              show-icon
            />
          </el-card>
          <el-card shadow="never">
            <template #header>处置工单（全程留痕示意）</template>
            <el-table :data="demoWorkOrders" stripe size="small" @row-click="openWorkOrderDetail">
              <el-table-column prop="id" label="工单号" width="100" />
              <el-table-column prop="type" label="类型" width="110" />
              <el-table-column prop="level" label="层级" width="80" />
              <el-table-column prop="stage" label="阶段" width="88" />
              <el-table-column prop="createdAt" label="创建时间" width="140" />
              <el-table-column prop="nodes" label="流程节点" min-width="200" />
            </el-table>
            <p class="muted mt-8">点击行可查看说明（演示）</p>
          </el-card>
        </el-space>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="alertDialog" title="工单节点（演示）" width="480px">
      <p>预警 → 核查 → 处置 → 归档；本表为静态数据，点击行仅作展示。</p>
      <template #footer>
        <el-button type="primary" @click="alertDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.qr-trace-page {
  padding: 0;
}
.qr-trace-page__intro {
  margin-bottom: 16px;
  border-radius: 8px;
}
.qr-trace-page__title {
  font-weight: 600;
  font-size: 16px;
}
.qr-trace-page__lead {
  margin: 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.65;
}
.qr-trace-page__tabs {
  border-radius: 8px;
  overflow: hidden;
}
.muted {
  margin: 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.6;
}
.mt-8 {
  margin-top: 8px;
}
.mt-12 {
  margin-top: 12px;
}
.mt-16 {
  margin-top: 16px;
}
.mb-12 {
  margin-bottom: 12px;
}
.mb-16 {
  margin-bottom: 16px;
}
.toolbar-gap {
  margin-top: 12px;
}
.tag-gap {
  margin-right: 8px;
  margin-bottom: 8px;
}
.section-label {
  font-weight: 500;
  font-size: 14px;
}
.qr-preview-card {
  min-height: 420px;
}
.qr-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
}
.qr-preview img {
  display: block;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}
.tier-card--public :deep(.el-card__header) {
  background: #ecf5ff;
}
.tier-card--private :deep(.el-card__header) {
  background: #f0f9eb;
}
</style>
