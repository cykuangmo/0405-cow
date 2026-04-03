/** 免疫计划（县级下发演示，无后端） */

export type ImmunityPlanPeriod = 'annual' | 'Q1' | 'Q2' | 'Q3' | 'Q4'

export interface ImmunityPlanRow {
  id: string
  year: number
  period: ImmunityPlanPeriod
  vaccineName: string
  /** 免疫对象说明 */
  targetDesc: string
  /** 免疫周期说明 */
  cycleDesc: string
  officerName: string
  planStartDate: string
  planEndDate: string
  /** 是否已下发 */
  issued: boolean
  issueDate?: string
  remark?: string
}

export const periodLabel: Record<ImmunityPlanPeriod, string> = {
  annual: '年度',
  Q1: '第一季度',
  Q2: '第二季度',
  Q3: '第三季度',
  Q4: '第四季度',
}

export const mockImmunityPlans: ImmunityPlanRow[] = [
  {
    id: 'ip-001',
    year: 2026,
    period: 'Q1',
    vaccineName: '口蹄疫 O 型·A 型二价',
    targetDesc: '全县存栏奶牛、肉牛，重点场户优先',
    cycleDesc: '春季集中免疫 1 次，抗体监测后补免',
    officerName: '县级防疫员 扎西',
    planStartDate: '2026-03-01',
    planEndDate: '2026-04-15',
    issued: true,
    issueDate: '2026-02-20',
  },
  {
    id: 'ip-002',
    year: 2026,
    period: 'annual',
    vaccineName: '布鲁氏菌病（S2）',
    targetDesc: '种公牛、繁育母牛及项目户',
    cycleDesc: '每年 1 次，与春防同步窗口',
    officerName: '县级防疫员 洛桑',
    planStartDate: '2026-04-01',
    planEndDate: '2026-05-30',
    issued: true,
    issueDate: '2026-03-01',
  },
  {
    id: 'ip-003',
    year: 2026,
    period: 'Q2',
    vaccineName: '牛结节性皮肤病',
    targetDesc: '沿交通线乡镇存栏牛只',
    cycleDesc: '紧急免疫一轮，21 日复评',
    officerName: '县级防疫员 尼玛',
    planStartDate: '2026-05-10',
    planEndDate: '2026-06-10',
    issued: false,
  },
]
