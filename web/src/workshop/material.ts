export type Category = '全部' | '解码算法' | '非植入采集' | '植入边界' | '反馈执行' | '无线与边缘'

export type Source = {
  id: string
  title: string
  publisher: string
  year: string
  kind: '同行评审' | '复现基准' | '厂商资料' | '官方文档'
  url: string
}

export type TechCard = {
  id: string
  index: string
  category: Exclude<Category, '全部'>
  title: string
  subtitle: string
  summary: string
  plain: {
    what: string
    advantage: string
    drawback: string
    solves: string
    factsNote: string
  }
  status: string
  accent: string
  facts: { label: string; value: string }[]
  limitations: string[]
  venture: string
  notConclude: string
  prompts: string[]
  sourceIds: string[]
}

export const sources: Source[] = [
  {
    id: 'S01',
    title: 'EEG-TCNet: An Accurate Temporal Convolutional Network for Embedded Motor-Imagery Brain–Machine Interfaces',
    publisher: 'arXiv / IEEE 论文',
    year: '2020',
    kind: '同行评审',
    url: 'https://arxiv.org/html/2006.00622',
  },
  {
    id: 'S02',
    title: 'The largest EEG-based BCI reproducibility study for open science: the MOABB benchmark',
    publisher: 'MOABB 复现研究',
    year: '2024',
    kind: '复现基准',
    url: 'https://arxiv.org/html/2404.15319',
  },
  {
    id: 'S03',
    title: 'OpenBCI Cyton Hardware FAQ',
    publisher: 'OpenBCI',
    year: '持续更新',
    kind: '厂商资料',
    url: 'https://docs.openbci.com/FAQ/HardFAQ/',
  },
  {
    id: 'S04',
    title: 'g.Nautilus Research Wireless EEG System',
    publisher: 'g.tec',
    year: '持续更新',
    kind: '厂商资料',
    url: 'https://www.gtec.at/product/gnautilus-research-wireless-eeg-system/',
  },
  {
    id: 'S05',
    title: 'EEG Headset Comparison',
    publisher: 'EMOTIV',
    year: '持续更新',
    kind: '厂商资料',
    url: 'https://www.emotiv.com/comparison',
  },
  {
    id: 'S06',
    title: 'DSI-24 Dry Electrode EEG Headset',
    publisher: 'Wearable Sensing',
    year: '持续更新',
    kind: '厂商资料',
    url: 'https://wearablesensing.com/dsi-24/',
  },
  {
    id: 'S07',
    title: 'Brain-actuated functional electrical stimulation elicits lasting arm motor recovery after stroke',
    publisher: 'Nature Communications',
    year: '2018',
    kind: '同行评审',
    url: 'https://www.nature.com/articles/s41467-018-04673-z',
  },
  {
    id: 'S08',
    title: 'Brain–machine interface in chronic stroke rehabilitation: a controlled study',
    publisher: 'Annals of Neurology / PubMed',
    year: '2013',
    kind: '同行评审',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23494615/',
  },
  {
    id: 'S09',
    title: 'Efficacy and safety of brain–computer interface for stroke rehabilitation: an overview of systematic review',
    publisher: 'Frontiers in Human Neuroscience',
    year: '2025',
    kind: '同行评审',
    url: 'https://doi.org/10.3389/fnhum.2025.1525293',
  },
  {
    id: 'S10',
    title: 'Inter- and intra-subject variability in EEG-based sensorimotor brain computer interface',
    publisher: 'Frontiers in Computational Neuroscience',
    year: '2020',
    kind: '同行评审',
    url: 'https://doi.org/10.3389/fncom.2019.00087',
  },
  {
    id: 'S11',
    title: 'Discrepancy between inter- and intra-subject variability in EEG-based motor imagery brain-computer interface: Evidence from multiple perspectives',
    publisher: 'Frontiers in Neuroscience',
    year: '2023',
    kind: '同行评审',
    url: 'https://doi.org/10.3389/fnins.2023.1122661',
  },
  {
    id: 'S12',
    title: 'Lab Streaming Layer: Introduction',
    publisher: 'LSL 项目',
    year: '持续更新',
    kind: '官方文档',
    url: 'https://labstreaminglayer.readthedocs.io/info/intro.html',
  },
  {
    id: 'S13',
    title: 'The lab streaming layer for synchronized multimodal recording',
    publisher: 'Imaging Neuroscience',
    year: '2025',
    kind: '同行评审',
    url: 'https://direct.mit.edu/imag/article/doi/10.1162/IMAG.a.136/132678/The-lab-streaming-layer-for-synchronized',
  },
  {
    id: 'S14',
    title: 'PRIME Study Brochure',
    publisher: 'Neuralink',
    year: '研究资料',
    kind: '厂商资料',
    url: 'https://neuralink.com/pdfs/PRIME-Study-Brochure.pdf',
  },
  {
    id: 'S15',
    title: 'About Stroke',
    publisher: '美国疾病控制与预防中心（CDC）',
    year: '2024',
    kind: '官方文档',
    url: 'https://www.cdc.gov/stroke/about/index.html',
  },
  {
    id: 'S16',
    title: 'Treatment and Intervention for Stroke',
    publisher: '美国疾病控制与预防中心（CDC）',
    year: '2024',
    kind: '官方文档',
    url: 'https://www.cdc.gov/stroke/treatment/index.html',
  },
  {
    id: 'S17',
    title: 'Post-Stroke Rehabilitation',
    publisher: '美国国家神经疾病与卒中研究所（NINDS）',
    year: '2025 版资料',
    kind: '官方文档',
    url: 'https://www.ninds.nih.gov/sites/default/files/2025-05/post-stroke-rehabilitation.pdf',
  },
  {
    id: 'S18',
    title: 'Stroke rehabilitation in adults (NG236)',
    publisher: '英国国家卫生与临床优化研究所（NICE）',
    year: '2023',
    kind: '官方文档',
    url: 'https://www.nice.org.uk/guidance/ng236/chapter/Recommendations',
  },
  {
    id: 'S19',
    title: '2026 Guideline for Adult Stroke Rehabilitation and Recovery',
    publisher: '美国心脏协会／美国卒中协会（AHA/ASA）',
    year: '2026',
    kind: '官方文档',
    url: 'https://professional.heart.org/en/guidelines-statements/2026-guideline-for-adult-stroke-rehabilitation-and-recovery-a-guideline-fromstr0000000000000536',
  },
  {
    id: 'S20',
    title: '中国脑卒中早期康复治疗指南',
    publisher: '中华神经科杂志',
    year: '2017',
    kind: '同行评审',
    url: 'https://cmab.yiigle.com/uploads/guide_html/%E4%B8%AD%E5%9B%BD%E8%84%91%E5%8D%92%E4%B8%AD%E6%97%A9%E6%9C%9F%E5%BA%B7%E5%A4%8D%E6%B2%BB%E7%96%97%E6%8C%87%E5%8D%97.html',
  },
  {
    id: 'S21',
    title: 'Motor neurone disease: assessment and management (NG42)',
    publisher: '英国国家卫生与临床优化研究所（NICE）',
    year: '2016，持续更新',
    kind: '官方文档',
    url: 'https://www.nice.org.uk/guidance/ng42/chapter/Recommendations',
  },
  {
    id: 'S22',
    title: '辅助与替代沟通中的脑机接口：系统综述',
    publisher: 'Frontiers in Human Neuroscience',
    year: '2022',
    kind: '同行评审',
    url: 'https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2022.952380/full',
  },
  {
    id: 'S23',
    title: '眼动及其他接入方式用于辅助沟通：系统综述',
    publisher: 'PubMed Central',
    year: '2023',
    kind: '同行评审',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10455505/',
  },
  {
    id: 'S24',
    title: 'Epilepsy',
    publisher: '世界卫生组织（WHO）',
    year: '持续更新',
    kind: '官方文档',
    url: 'https://www.who.int/news-room/fact-sheets/detail/epilepsy',
  },
  {
    id: 'S25',
    title: 'Automated seizure detection using wearable devices: A clinical practice guideline',
    publisher: 'ILAE / IFCN · Clinical Neurophysiology',
    year: '2021',
    kind: '同行评审',
    url: 'https://pubmed.ncbi.nlm.nih.gov/33666944/',
  },
  {
    id: 'S26',
    title: 'Epilepsies in children, young people and adults (NG217)',
    publisher: '英国国家卫生与临床优化研究所（NICE）',
    year: '2022，持续更新',
    kind: '官方文档',
    url: 'https://www.nice.org.uk/guidance/ng217/chapter/Recommendations',
  },
  {
    id: 'S27',
    title: 'Consumer sleep technology: an American Academy of Sleep Medicine position statement',
    publisher: '美国睡眠医学学会（AASM）',
    year: '2018',
    kind: '官方文档',
    url: 'https://aasm.org/advocacy/position-statements/consumer-sleep-technology/',
  },
  {
    id: 'S28',
    title: 'AASM clinical practice guideline: use of actigraphy',
    publisher: '美国睡眠医学学会（AASM）',
    year: '2018',
    kind: '官方文档',
    url: 'https://aasm.org/actigraphy-guideline-release/',
  },
  {
    id: 'S29',
    title: '非侵入脑刺激、闭环声音与睡眠：综述原文入口',
    publisher: 'PubMed Central',
    year: '2025',
    kind: '同行评审',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12426730/',
  },
  {
    id: 'S30',
    title: 'Drowsy Driving',
    publisher: '美国国家公路交通安全管理局（NHTSA）',
    year: '持续更新',
    kind: '官方文档',
    url: 'https://www.nhtsa.gov/risky-driving/drowsy-driving',
  },
  {
    id: 'S31',
    title: 'Reduce Fatigue and Related Incidents',
    publisher: '美国国家职业安全卫生研究所（NIOSH）',
    year: '持续更新',
    kind: '官方文档',
    url: 'https://www.cdc.gov/niosh/newsroom/feature/reduce-fatigue.html',
  },
  {
    id: 'S32',
    title: '驾驶疲劳检测方法综述：图像、生理、车辆行为与多模态',
    publisher: 'PubMed Central',
    year: '2022',
    kind: '同行评审',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8914892/',
  },
  {
    id: 'S33',
    title: 'Unlocking high-quality teaching: Using formative assessment and feedback',
    publisher: '经济合作与发展组织（OECD）',
    year: '2025',
    kind: '官方文档',
    url: 'https://www.oecd.org/en/publications/unlocking-high-quality-teaching_f5b82176-en/full-report/using-formative-assessment-and-feedback_189fb6dc.html',
  },
  {
    id: 'S34',
    title: 'Metacognition and Self-regulated Learning: Guidance Report',
    publisher: 'Education Endowment Foundation（EEF）',
    year: '2025',
    kind: '官方文档',
    url: 'https://d2tic4wvo1iusb.cloudfront.net/production/eef-guidance-reports/metacognition/metacognition-and-self-regulated-learning_guidance-report.v.2.4.0.pdf',
  },
  {
    id: 'S35',
    title: 'Neurofeedback for Attention-Deficit/Hyperactivity Disorder: Systematic Review and Meta-Analysis',
    publisher: 'JAMA Psychiatry',
    year: '2024',
    kind: '同行评审',
    url: 'https://jamanetwork.com/journals/jamapsychiatry/fullarticle/2827733',
  },
]

const baseCards: Omit<TechCard, 'plain'>[] = [
  {
    id: 'eeg-tcnet', index: 'A01', category: '解码算法', title: 'EEG-TCNet', subtitle: '轻量运动想象分类',
    summary: '用时间卷积压缩模型规模，适合讨论“低算力是否足以支撑实时反馈”。',
    status: '公开基准结果', accent: '#19776c',
    facts: [
      { label: '同基准准确率', value: '77.34%' }, { label: '参数量', value: '4.27k' },
      { label: '计算量', value: '6.8 MMAC' }, { label: '特征图内存', value: '396 kB' },
    ],
    limitations: ['结果来自 BCI IV-2a 的 9 名受试者，不是脑卒中患者。', '197 ms 是特定 ARM M7 与 34.45 MMAC/s 假设下的估算，不是所有设备的实测延时。'],
    venture: '可作为床旁或居家边缘推理的候选基线，但必须重新验证患者数据、校准时间和跨日稳定性。',
    notConclude: '不能由公开集准确率推出临床康复有效，也不能把 4.5 秒输入窗长当成推理延时。',
    prompts: ['模型输入窗、预处理、排队和反馈渲染各占多少时间？', '换一位患者或第二天使用时，需要多少校准数据？', '低置信度时，系统应该拒绝触发还是继续输出？'],
    sourceIds: ['S01', 'S10', 'S11'],
  },
  {
    id: 'riemannian', index: 'A02', category: '解码算法', title: '黎曼几何方法', subtitle: '小数据下的稳健基线',
    summary: '直接利用协方差结构分类，适合与深度学习作“数据需求—泛化—算力”的三角比较。',
    status: '复现基准支持', accent: '#19776c',
    facts: [
      { label: '同表准确率', value: '74.77%' }, { label: '同表参数量', value: '50.0k' },
      { label: '特征图内存', value: '49 kB' }, { label: '跨库复现', value: '30 条流水线 / 36 数据集' },
    ],
    limitations: ['不同论文的预处理、划分方式与指标不可直接混排。', '稳健并不等于无需校准，也不保证脑卒中人群上的性能。'],
    venture: '适合作为创业方案的对照组：先证明复杂模型带来的增益，值得额外的数据、功耗和维护成本。',
    notConclude: '不能把“传统方法”理解为过时，也不能把复现研究的总体趋势当作某个产品的保证。',
    prompts: ['与深度模型相比，节省的是训练数据、计算量还是维护成本？', '是否要把协方差质量、电极脱落和异常试次暴露给治疗师？', '你的方案用什么实验证明新模型优于这个基线？'],
    sourceIds: ['S01', 'S02'],
  },
  {
    id: 'tpct', index: 'A03', category: '解码算法', title: 'TPCT', subtitle: '高性能 Transformer 对照',
    summary: '以更高准确率和更大计算量为对照，训练大家追问“高分是否值得系统代价”。',
    status: '公开基准结果', accent: '#19776c',
    facts: [
      { label: '同基准准确率', value: '88.87%' }, { label: '参数量', value: '7.78M' },
      { label: '计算量', value: '1.73 GMAC' }, { label: '同假设推理估算', value: '约 50 s' },
    ],
    limitations: ['论文同表结果不代表同等临床外部有效性。', '约 50 s 是特定嵌入式算力假设下的估算，说明部署失配，不是通用实测。'],
    venture: '适合用作反例：离线排行榜更优，可能仍无法满足闭环训练的实时交互。',
    notConclude: '不能宣称它临床上最好，也不能把估算延时当作所有处理器上的固定值。',
    prompts: ['端到端反馈允许多少延时？谁规定这个阈值？', '云端推理带来的网络依赖是否可接受？', '参数量、MAC、内存和实际功耗之间如何实测？'],
    sourceIds: ['S01'],
  },
  {
    id: 'cyton', index: 'H01', category: '非植入采集', title: 'OpenBCI Cyton', subtitle: '开放式 8 通道采集板',
    summary: '开放硬件与原始数据接口便于原型验证，但电极、佩戴与研究流程需要自行搭建。',
    status: '厂商标称 · 研究原型', accent: '#b17a27',
    facts: [
      { label: '通道', value: '8（可扩至 16）' }, { label: '采样率', value: '250 Hz / 扩展 125 Hz' },
      { label: '分辨率', value: '24 bit' }, { label: '连接', value: 'USB 无线接收器' },
    ],
    limitations: ['电极需另配，扩展通道后采样率下降。', '开放式原型平台不等于经过临床验证的完整康复设备。'],
    venture: '适合快速验证数据链和交互原型；商业化时需重新评估信号质量、可制造性、合规与维护。',
    notConclude: '不能因“开放”就默认可自由获得原始数据、可医疗使用或可无线稳定运行。',
    prompts: ['电极、放大器、电池和外壳合计多大、多重？', '原始数据、事件标记和固件是否完全可访问？', '电极准备、清洁和故障排查由谁完成？'],
    sourceIds: ['S03'],
  },
  {
    id: 'gnautilus', index: 'H02', category: '非植入采集', title: 'g.Nautilus', subtitle: '多通道无线研究系统',
    summary: '通道与电极选择更完整，用于讨论科研采集能力和真实使用负担的交换。',
    status: '厂商标称 · 研究用途', accent: '#b17a27',
    facts: [
      { label: '通道', value: '8 / 16 / 32 / 64' }, { label: '分辨率', value: '24 bit' },
      { label: '最高采样率', value: '500 Hz（8–32 通道）' }, { label: '无线', value: '2.4 GHz' },
    ],
    limitations: ['64 通道时最高 250 Hz，配置之间不能混用参数。', '无线与研究用途标签不证明临床有效性或家庭场景易用性。'],
    venture: '可作为治疗室内高通道方案的对照，进一步测算准备时间、人员成本和信号增益。',
    notConclude: '不能把“最高 500 Hz”套到所有通道配置，也不能把 2.4 GHz 等同于已验证的端到端低延时。',
    prompts: ['增加通道改善了哪个任务指标，增加了多少佩戴负担？', '湿电极与干电极如何影响准备时间和信号质量？', '整机体积、重量、功耗和连续续航需要向厂商确认什么？'],
    sourceIds: ['S04'],
  },
  {
    id: 'epocx', index: 'H03', category: '非植入采集', title: 'EMOTIV EPOC X', subtitle: '便携式盐水电极系统',
    summary: '以便携和集成为特点，适合分析消费级工作流进入康复研究时的边界。',
    status: '厂商标称 · 非诊断用途', accent: '#b17a27',
    facts: [
      { label: '通道', value: '14 + 2 参考' }, { label: '采样', value: '256 SPS' },
      { label: '电极', value: '盐水电极' }, { label: '续航 / 连接', value: '约 9 h / 蓝牙或 USB' },
    ],
    limitations: ['厂商明确不作为临床诊断设备使用。', '盐水准备、头发接触与运动伪迹会影响实际工作流。'],
    venture: '可探索训练依从性、便携交互或研究工具，不应默认替代医疗级诊断与监护。',
    notConclude: '不能把便携等同于患者可独立佩戴，也不能由续航推导出稳定解码时长。',
    prompts: ['患者单手或照护者能否完成佩戴和盐水准备？', '运动传感器能否用于识别伪迹，而不是增加“脑信号”？', '蓝牙断连时训练如何安全暂停并保留记录？'],
    sourceIds: ['S05'],
  },
  {
    id: 'dsi24', index: 'H04', category: '非植入采集', title: 'Wearable Sensing DSI-24', subtitle: '干电极无线采集',
    summary: '干电极减少部分准备步骤，但舒适、接触质量与患者独立操作仍需现场验证。',
    status: '厂商标称 · 研究设备', accent: '#b17a27',
    facts: [
      { label: '通道', value: '21 + 3 辅助' }, { label: '采样率', value: '300 Hz' },
      { label: '连接 / 距离', value: '蓝牙 / 标称约 10 m' }, { label: '数据接口', value: 'CSV / EDF / API / LSL' },
    ],
    limitations: ['标称距离与续航不是目标场所的实测结果。', '干电极并不自动解决头发、压力、运动伪迹与长期舒适性。'],
    venture: '适合作为家庭训练工作流的假设起点，重点验证照护者负担与可持续使用。',
    notConclude: '不能由“超过 24 小时续航”推出整天有效采集，也不能省略现场无线测试。',
    prompts: ['每次佩戴需要几分钟、几个步骤、几名人员？', '头皮压痛、电极滑移和长发人群如何处理？', '标称 10 m 在治疗室、病区和家庭隔墙环境下是否成立？'],
    sourceIds: ['S06'],
  },
  {
    id: 'implant', index: 'B01', category: '植入边界', title: '植入式路线对照', subtitle: '信号收益与系统代价',
    summary: '植入电极可提高信号质量，同时引入手术、长期可靠性、封装、散热和监管问题。',
    status: '仅作路线比较', accent: '#8b667d',
    facts: [
      { label: 'N1 公开规格', value: '1024 电极 / 64 线程' },
      { label: '研究状态', value: '临床研究，不等于常规康复产品' },
      { label: '关键新增环节', value: '手术 + 植入体 + 随访' },
      { label: '本场默认路径', value: '非植入式，除非能证明必要性' },
    ],
    limitations: ['植入式研究目标常为严重瘫痪者的沟通与控制，不能直接迁移为卒中康复证据。', '面积、体积、功耗、温升与寿命必须按具体器件查证，不能凭通道数判断。'],
    venture: '只有非植入方案无法满足关键需求时，才论证植入收益是否足以覆盖手术和长期管理成本。',
    notConclude: '不能把植入式等同于更先进或更适合所有患者，也不能把临床研究设备写成已上市康复方案。',
    prompts: ['植入体的面积、体积、重量和电极阵列覆盖范围分别是多少？', '平均／峰值功耗、供电方式、充电周期和组织温升限制是什么？', '无线带宽、封装气密性、电极寿命和失效后的取出策略如何验证？', '手术、住院、随访和监管成本由谁承担？'],
    sourceIds: ['S14', 'S07', 'S09'],
  },
  {
    id: 'fes', index: 'F01', category: '反馈执行', title: 'BCI + FES', subtitle: '意图相关电刺激反馈',
    summary: '把解码的运动意图与功能性电刺激同步，形成“意图—动作—感觉”闭环。',
    status: '小样本随机研究', accent: '#506fa3',
    facts: [
      { label: 'Biasiucci 研究', value: '27 名慢性期患者' },
      { label: '分组', value: 'BCI–FES 14 / 随机 FES 13' },
      { label: '干预', value: '6 周' },
      { label: '随访', value: '6–12 个月' },
    ],
    limitations: ['样本小，盲法推测可能存在；FES 动作重复性和部分次要结局存在限制。', '刺激强度、皮肤状况、疲劳和禁忌证需要专业人员管理。'],
    venture: '创业切口可以不是“发明 FES”，而是降低校准和设置成本、提高训练可解释性与依从性。',
    notConclude: '不能把一项研究写成普遍临床疗效，也不能忽略常规 FES 这一更简单的替代方案。',
    prompts: ['BCI 触发相比定时或 EMG 触发增加了什么可测量价值？', '电极放置、强度调节、皮肤检查与人工停止由谁负责？', '训练有效性的主要结局是功能量表、实际活动还是解码准确率？'],
    sourceIds: ['S07', 'S09'],
  },
  {
    id: 'orthosis', index: 'F02', category: '反馈执行', title: 'BCI + 手部矫形器', subtitle: '运动意图驱动外部动作',
    summary: '以机械辅助完成手部动作，提供视觉、本体感觉与任务反馈。',
    status: '小样本对照研究', accent: '#506fa3',
    facts: [
      { label: 'Ramos-Murguialday 研究', value: '32 名慢性期严重手无力患者' },
      { label: '分组', value: '16 / 16' },
      { label: '比较', value: '脑活动触发 / 随机动作' },
      { label: '共同条件', value: '两组均接受相同物理治疗' },
    ],
    limitations: ['矫形器尺寸、穿脱、关节对线、夹压风险和机械故障需要工程与临床共同验证。', '研究中的额外收益不能脱离共同物理治疗背景单独解释。'],
    venture: '可围绕轻量化穿脱、训练内容、数据记录和家庭依从性设计，而非只追求机械自由度。',
    notConclude: '不能由“设备动了”推断患者主动功能恢复，也不能忽略对照组也在接受治疗。',
    prompts: ['穿脱需要几名照护者、多少时间？', '异常解码时如何限位、泄力和人工急停？', '机械动作是否与患者意图和任务目标真正同步？'],
    sourceIds: ['S08', 'S09'],
  },
  {
    id: 'wireless', index: 'W01', category: '无线与边缘', title: '无线传输与 LSL', subtitle: '连接不等于同步',
    summary: '无线负责传输，LSL 等框架负责流发现、时间戳与多设备同步；两者不能混为一谈。',
    status: '官方文档 + 参考论文', accent: '#4c7186',
    facts: [
      { label: 'LSL 作用', value: '采集 / 网络 / 同步 / 近实时访问' },
      { label: '关键单位', value: '样本时间戳 + 时钟偏移' },
      { label: '可记录', value: '多流集中记录与离线复核' },
      { label: '必须实测', value: '丢包 / 抖动 / 断连恢复' },
    ],
    limitations: ['蓝牙或 Wi-Fi 的理论速率不是系统实际吞吐与延时。', 'LSL 的时间同步不会自动修复采集端延迟、刺激显示延迟或算法窗长。'],
    venture: '把“可观测性”做成产品能力：显示信号质量、包丢失、设备时钟和反馈事件，而不是只给一个准确率。',
    notConclude: '不能用理论带宽代替端到端延时，也不能把 LSL 同步精度直接当作整套硬件的实测指标。',
    prompts: ['从脑信号采样到电刺激／机械动作，各段延时如何打点测量？', '丢包、乱序、时钟漂移和时间戳抖动如何记录与报警？', '断连时默认停止、保持还是重试？哪种状态最安全？'],
    sourceIds: ['S12', 'S13'],
  },
  {
    id: 'edge', index: 'W02', category: '无线与边缘', title: '边缘计算与系统预算', subtitle: '把模型放回完整闭环',
    summary: '在采集端、手机或床旁主机推理，需要共同分配内存、算力、功耗、散热和网络预算。',
    status: '工程设计任务', accent: '#4c7186',
    facts: [
      { label: '对比尺度', value: '4.27k → 7.78M 参数' },
      { label: '计算尺度', value: '6.8 MMAC → 1.73 GMAC' },
      { label: '闭环组成', value: '采集 + 预处理 + 推理 + 传输 + 执行' },
      { label: '游戏设定', value: '先给出预算，再选模型' },
    ],
    limitations: ['MAC 与参数量不能直接换算为功耗；芯片、内存访问和实现方式都会改变结果。', '本地推理降低网络依赖，但可能增加设备体积、热量和维护复杂度。'],
    venture: '可探索软硬件协同和模块化部署，但必须用目标处理器的实测数据支撑。',
    notConclude: '不能用 FLOPS／MAC 单项指标宣称低功耗，也不能忽略预处理与无线模块的能耗。',
    prompts: ['设备面积、体积和电池容量上限由患者、治疗师还是佩戴位置决定？', '平均／峰值功耗、表面温升和续航如何测量？', '模型、预处理、无线和屏幕分别占多少功耗与内存？', '无网络时核心训练是否仍可使用，数据如何补传？'],
    sourceIds: ['S01', 'S12'],
  },
]

const plainExplanations: Record<string, TechCard['plain']> = {
  'eeg-tcnet': {
    what: '让电脑从脑电信号里猜出患者想做哪种动作，而且需要的计算比较少。',
    advantage: '模型小、计算少，更有机会装进床旁或便携设备，不必一直依赖网络。',
    drawback: '测试对象不是脑卒中患者；换一个人或第二天再用，表现可能下降，需要重新校准。',
    solves: '帮助识别患者是否正在尝试运动，以便及时给出机械或电刺激反馈。',
    factsNote: '77.34% 只表示在特定测试中，大约每 100 次能猜对 77 次，不代表康复有效率。4.27k 是模型参数数量，用来说明模型较小。',
  },
  riemannian: {
    what: '不依赖很大的神经网络，而是比较脑电信号的整体特征，判断患者想做什么动作。',
    advantage: '通常需要的数据和计算更少，适合作为一个简单、实用的对照方案。',
    drawback: '并不是拿来就能用；电极接触不好、换人换天仍可能影响结果，患者身上的表现还要另做验证。',
    solves: '用较低成本完成运动意图识别，也能检验复杂模型多花的钱和电是否值得。',
    factsNote: '74.77% 同样只是公开数据上的分类结果。30 条流水线、36 个数据集说明它经历过多种复现比较，不等于在所有患者和场景中都稳定。',
  },
  tpct: {
    what: '用一个更大的 AI 模型分析脑电信号，猜出患者想做哪种动作。',
    advantage: '在同一张对照表里准确率更高，可以用来看看“更复杂的模型能多猜对多少”。',
    drawback: '模型和计算量都大得多；在一种嵌入式算力假设下可能要算很久，难以跟上即时反馈。',
    solves: '适合当高性能对照，帮助判断多出来的准确率是否值得更贵的硬件和更长的等待。',
    factsNote: '88.87% 不是患者康复有效率。约 50 秒只是在特定低算力假设下的估算，不是所有电脑都要这么久，但足以提醒我们先测实际设备。',
  },
  cyton: {
    what: '一块开放式脑电采集板，能把头部 8 个位置的信号送进电脑，电极和程序可以自己搭配。',
    advantage: '接口开放，方便查看数据和修改原型，适合快速搭出第一条采集链路。',
    drawback: '电极、外壳和使用流程要自己搭；扩展到 16 通道后采样率会下降，也不是直接可用于临床的完整设备。',
    solves: '帮助小组快速验证“采集脑电—识别意图—触发反馈”这条链能不能跑通。',
    factsNote: '8 通道指 8 个采集位置，不是 8 种功能。250 Hz 指每秒记录 250 次；24 bit 是信号数字化精度，不能当成识别准确率。',
  },
  gnautilus: {
    what: '一套戴在头上的无线脑电采集系统，可以选 8、16、32 或 64 个采集位置。',
    advantage: '配置选择多、采样速度较高，适合需要较完整脑电信息的科研采集。',
    drawback: '电极越多，准备和清洁通常越复杂；64 通道时采样率会下降，无线也不等于在家庭里一定好用。',
    solves: '在治疗室采集更多位置的脑电，并检验增加采集位置是否真的让训练更好。',
    factsNote: '500 Hz 只适用于部分通道配置，不能和 64 通道拼成一套“最高参数”。通道更多也不自动等于患者恢复更好。',
  },
  epocx: {
    what: '一套较便携的无线脑电帽，用盐水电极接触头皮，采集 14 个位置的信号。',
    advantage: '设备集成度较高，可用蓝牙连接，适合带到不同研究或训练场景。',
    drawback: '盐水准备、头发和运动都会影响信号；厂商不把它作为诊断设备，便携也不代表患者能独立佩戴。',
    solves: '探索较灵活的脑电采集和交互方式，尤其适合研究移动使用与训练记录。',
    factsNote: '14 + 2 中后两个是参考电极，不能简单说成 16 个测量通道。约 9 小时是标称续航，不等于能连续稳定解码 9 小时。',
  },
  dsi24: {
    what: '一套使用干电极的无线脑电帽，不需要像湿电极那样额外涂导电介质。',
    advantage: '减少部分准备步骤，并提供蓝牙和多种数据接口，便于接入训练软件。',
    drawback: '干电极仍可能压痛、滑动或受头发影响；戴着方便不代表信号一定好，也不代表患者能自己操作。',
    solves: '尝试缩短每次训练前的准备时间，减轻治疗师或照护者的操作负担。',
    factsNote: '21 + 3 指 21 个主要采集通道和 3 个辅助通道。标称约 10 米不是隔墙实测距离，续航长短也不等于有效采集时长。',
  },
  implant: {
    what: '通过手术把微小电极放到脑部附近采集信号，与戴在头外的非植入设备是两条不同路线。',
    advantage: '离神经信号来源更近，有机会获得更清楚、更丰富的信息。',
    drawback: '要承担手术、散热、供电、封装、寿命和长期随访等问题；用于严重瘫痪研究的结果不能直接当成卒中康复证据。',
    solves: '只有在头外设备确实无法满足关键需求时，才值得研究它是否能带来足够大的额外价值。',
    factsNote: '1024 个电极不代表 1024 种功能，更不代表疗效。临床研究中的设备也不是已经上市、可以常规使用的康复产品。',
  },
  fes: {
    what: '电脑判断患者正在尝试动手时，用电刺激让目标肌肉收缩，让“想动、动作、感觉”尽量同时发生。',
    advantage: '即使患者很难主动做出明显动作，也有机会把运动意图和真实感觉反馈配对。',
    drawback: '研究样本还较小；刺激强度、皮肤、疲劳和禁忌证都要由专业人员管理，不能保证人人有效。',
    solves: '为严重手无力患者增加一种主动参与训练的方式，也可研究如何减少设置和校准负担。',
    factsNote: '27 人是这项研究的总人数，不代表所有患者。6 周干预和 6–12 个月随访是研究安排，不是可以直接照搬的治疗处方。',
  },
  orthosis: {
    what: '识别到患者想动手的信号后，让手部机械装置帮忙张开或活动手指。',
    advantage: '患者即使自己动不了，也能看到并感觉到手部动作，把意图与外部动作联系起来。',
    drawback: '尺寸、穿脱、关节对齐、夹压和急停都要验证；研究人数较少，而且两组都同时接受物理治疗。',
    solves: '辅助严重手无力患者完成训练动作，也可围绕更轻、更易穿脱的家庭设备做创新。',
    factsNote: '32 人分成两组，每组 16 人，用来比较不同触发方式。两组都接受相同物理治疗，所以不能把全部改善都归给机械装置。',
  },
  wireless: {
    what: '无线像“路”，负责搬运数据；LSL 像“统一时钟”，负责给数据标时间并对齐不同设备。',
    advantage: '能把脑电、算法和反馈设备放到同一条时间线上，集中记录，事后检查哪里出了问题。',
    drawback: '无线仍可能丢包、延迟或断连；LSL 也不会自动修好采集慢、屏幕慢或算法算得慢。',
    solves: '帮助确认反馈究竟何时发生，发现延迟、丢包和设备时间不一致，让闭环更容易排查。',
    factsNote: '网络理论速度不是整套设备的实际延时。有了时间戳也不代表每次刺激都完全同步，仍要实测丢包、抖动和断连恢复。',
  },
  edge: {
    what: '把计算放在脑电设备、手机或床旁电脑上，而不是全部交给远端服务器，并一起考虑电量、速度和发热。',
    advantage: '核心训练有机会在断网时继续，减少对网络的依赖，也更容易控制数据放在哪里。',
    drawback: '本地芯片可能让设备更大、更热、更费电；模型能运行，不等于整套设备能舒适、稳定地使用。',
    solves: '决定计算放在哪里、设备做多大、电池用多久，让便携或居家闭环真正跑得起来。',
    factsNote: '4.27k 与 7.78M 是在比较模型大小，6.8 MMAC 与 1.73 GMAC 是在比较计算量；它们都不能直接换算成功耗或实际等待时间。',
  },
}

export const cards: TechCard[] = baseCards.map((card) => ({ ...card, plain: plainExplanations[card.id]! }))

export const algorithmRows = [
  ['EEGNet（复现）', '72.40%', '2.63k', '13.1 MMAC', '396 kB'],
  ['Shallow ConvNet（复现）', '74.31%', '47.3k', '63.0 MMAC', '1013 kB'],
  ['FBCSP', '73.70%', '261k', '104 MMAC', '50 kB'],
  ['Riemannian', '74.77%', '50.0k', '未统一报告', '49 kB'],
  ['MSFBCNN', '75.80%', '155k', '202 MMAC', '5775 kB'],
  ['EEG-TCNet', '77.34%', '4.27k', '6.8 MMAC', '396 kB'],
  ['CNN++', '81.10%', '240k', '96.4 MMAC', '499 kB'],
  ['TPCT', '88.87%', '7.78M', '1.73 GMAC', '524 kB'],
  ['Variable EEG-TCNet', '83.84%', '最大 20.5k', '12.1 MMAC', '792 kB'],
]

export const promptGroups = [
  {
    id: 'hardware', label: '01 / 硬件形态', title: '植入式与非植入式，分别对硬件提出什么要求？',
    questions: ['电极与整机的面积、体积、重量、佩戴位置，上限由谁决定？', '通道数增加后，采样率、带宽、电池和准备时间如何变化？', '植入式还要回答：封装、生物相容性、手术路径、温升、寿命与取出策略。', '非植入式还要回答：头发、皮肤、运动伪迹、压痛、清洁和独立佩戴。'],
  },
  {
    id: 'power', label: '02 / 功耗与计算', title: '“能跑模型”是否等于“能做成产品”？',
    questions: ['平均与峰值功耗是多少？采集、无线、推理、显示各占多少？', '参数量和 MAC 如何转化为目标芯片上的实测延时、内存和能耗？', '输入窗、预处理、通信、执行器各占多少端到端时间？', '电池续航按开机时间还是有效训练时间计算？散热与表面温升呢？'],
  },
  {
    id: 'signal', label: '03 / 数据与算法', title: '公开数据集上的高分，距离患者还有多远？',
    questions: ['数据来自健康人还是患者？训练、验证是否按受试者严格划分？', '新患者与跨日使用需要多少校准？性能下降如何被发现？', '低置信度、眨眼、肌电和电极脱落时，系统是否拒绝触发？', '与更简单算法或非 BCI 方案相比，新增收益是什么？'],
  },
  {
    id: 'wireless', label: '04 / 无线与安全', title: '连接成功之后，闭环就可靠了吗？',
    questions: ['如何实测丢包、乱序、时钟漂移、时间戳抖动与断连恢复？', '断连、误触发或机械异常时，默认安全状态是什么？', '是否有硬件限位、人工急停、刺激强度上限和操作日志？', '神经数据、训练记录与远程访问如何授权和留痕？'],
  },
  {
    id: 'evidence', label: '05 / 价值与证据', title: '技术改进如何变成临床与商业价值？',
    questions: ['使用、受益、付费、采购和维护分别是谁？', '现有替代是治疗师训练、常规 FES、EMG 触发、机器人还是不做？', '主要结局是解码准确率、训练时间、功能量表还是日常活动？', '最危险的假设是什么？能否在 7 天内用访谈或小实验证伪？'],
  },
]
