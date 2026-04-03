/**
 * 区划名称等展示用藏文（与 region.ts 中 id 对应，不改动 id/code/type 等结构字段）
 * 村民小组藏文在 region.ts 源数据中按村拆分至各小组节点
 */
export type RegionBoPatch = { nameBo: string }

export const mockRegionBoById: Record<string, RegionBoPatch> = {
  'tw-nanmulin': { nameBo: 'རྣམ་སྒྲིལ་གྲོང་རྡལ།' },
  'vl-xingfu': { nameBo: 'བདེ་སྐྱིད་གྲོང་ཚོ།' },
  'vl-tuanjie': { nameBo: 'མཐུན་སྒྲིལ་གྲོང་ཚོ།' },
  'tw-aima': { nameBo: 'ཨའེ་མཱ་ཤང་།' },
  'vl-aima': { nameBo: 'ཨའེ་མཱ་གྲོང་ཚོ།' },
  'vl-chaka': { nameBo: 'ཚ་ཁ་གྲོང་ཚོ།' },
  'tw-chaer': { nameBo: 'ཚར་ཤང་།' },
  'vl-chaer': { nameBo: 'ཚར་གྲོང་ཚོ།' },
  'tw-kazi': { nameBo: 'ཁ་ཟི་ཤང་།' },
  'vl-kazi': { nameBo: 'ཁ་ཟི་གྲོང་ཚོ།' },
  'vl-kangsa': { nameBo: 'ཁང་ས་གྲོང་ཚོ།' },
  'tw-duojiao': { nameBo: 'དོ་ཅོའོ་ཤང་།' },
  'vl-duojiao': { nameBo: 'དོ་ཅོའོ་གྲོང་ཚོ།' },
  'tw-pudang': { nameBo: 'ཕུ་དང་ཤང་།' },
  'vl-pudang': { nameBo: 'ཕུ་དང་གྲོང་ཚོ།' },
  'tw-rendui': { nameBo: 'རིན་སྡེར་ཤང་།' },
  'vl-rendui': { nameBo: 'རིན་སྡེར་གྲོང་ཚོ།' },
  'tw-qiemu': { nameBo: 'ཆི་མུའུ་ཤང་།' },
  'vl-qiemu': { nameBo: 'ཆི་མུའུ་གྲོང་ཚོ།' },
  'tw-dana': { nameBo: 'ཏ་ན་ཤང་།' },
  'vl-dana': { nameBo: 'ཏ་ན་གྲོང་ཚོ།' },
  'tw-mangre': { nameBo: 'མང་རེ་ཤང་།' },
  'vl-mangre': { nameBo: 'མང་རེ་གྲོང་ཚོ།' },
  'tw-suojin': { nameBo: 'སོ་ཅིན་ཤང་།' },
  'vl-suojin': { nameBo: 'སོ་ཅིན་གྲོང་ཚོ།' },
  'tw-tudan': { nameBo: 'ཐུ་པུ་ཅ་ཤང་།' },
  'vl-tudan': { nameBo: 'ཐུ་པུ་ཅ་གྲོང་ཚོ།' },
  'tw-rendui2': { nameBo: 'རེ་ཏང་ཤང་།' },
  'vl-redang': { nameBo: 'རེ་ཏང་གྲོང་ཚོ།' },
  'tw-lacun': { nameBo: 'ལྦུ་ཕུ་ཤང་།' },
  'vl-lacun': { nameBo: 'ལྦུ་ཕུ་གྲོང་ཚོ།' },
  'tw-jiacha': { nameBo: 'ཅ་ཚོ་ཤང་།' },
  'vl-jiacha': { nameBo: 'ཅ་ཚོ་གྲོང་ཚོ།' },
}
