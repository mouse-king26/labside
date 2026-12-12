import { BatteryCharging, BrainCircuit, Box, Bot } from 'lucide-react'

export const topics = [
  {
    path: '/bci', name: '脑机接口', english: 'Brain–Computer Interface', icon: BrainCircuit,
    question: '只想象抬手，电脑能识别出来吗？', color: '#147568',
    steps: ['感知','解码','反馈','观察','调整'],
    intro: '从上肢康复训练出发，检验动作反馈能否跟上患者的运动意图。',
  },
  {
    path: '/world-model', name: '世界模型', english: 'World Models', icon: Box,
    question: '能不能先在电脑里试着推一次箱子？', color: '#2454a4',
    steps: ['观察','建模','预测','规划','验证'],
    intro: '仓库改造前，能否先在模型里演练一次？从叉车绕行到货架调整，找出值得交给模拟器的决策。',
  },
  {
    path: '/embodied-ai', name: '具身智能', english: 'Embodied AI', icon: Bot,
    question: '怎样让机器人把商品放进正确的筐？', color: '#536170',
    steps: ['感知','理解','规划','执行','反馈'],
    intro: '一箱混装商品里，有软袋、反光瓶和易碎品。哪些值得交给机械臂？把失败重试和人工接管也算进成本。',
  },
  {
    path: '/energy-storage', name: '新型储能', english: 'Energy Storage', icon: BatteryCharging,
    question: '低价时充电，高价时用，能省多少钱？', color: '#b44a09',
    steps: ['计量','预测','调度','执行','评估'],
    intro: '同一座园区，调整生产时段和加装储能，哪种方案更划算？用负荷曲线和真实账单检验节省空间。',
  },
]
export type Topic = typeof topics[number]
