import type { Material } from './types'

export const robot: Material = {
  background: [
    [
      "机器人接到一张订单",
      "设想一家电商小仓库。操作员从混装箱取出指定商品，放入对应订单筐，再扫码核验。具身智能要把观察、决策和动作连起来，每次移动都可能改变下一帧看到的场景。",
      "两盒茶叶颜色相同、规格不同。夹起一盒算抓取成功，只有规格、数量和筐位都正确才算订单行完成。"
    ],
    [
      "先画出人工流程",
      "沿着接单、定位、抓取、放置、复核画流程图。逐段记录等待时间和返工，区分看不清、拿不稳、放错筐。先用分格料箱和条码提示做低成本对照。",
      "如果瓶颈是扫码排队，缩短机械臂动作时间能改善整班产量吗？"
    ],
    [
      "示范里藏着选择偏差",
      "DROID 与 Open X-Embodiment 展示了不同现场及设备的数据组织方式。示范中出现过的物体、视角和动作决定了哪些条件有证据支持。把新品和新货架留到独立测试。",
      "整段录像按日期和批次划分，避免同一次操作的相邻画面同时进入训练和测试。"
    ],
    [
      "让错误进入统计",
      "一次任务从接单算起，到核验通过或超时结束。重复抓取仍算同一任务。分别报告首次自主成功、重试后成功、人工接管、失败，并记录破损。",
      "假设 100 单中首次成功 80 单，重试成功 10 单，人工救回 7 单，失败 3 单。最终交付 97 单，其中自主完成 90 单。"
    ],
    [
      "谁承担停机成本",
      "按完整班次算账。将设备租赁、集成分摊、值守、维修、能耗和错件损失相加，除以合格交付件数。用同一批订单与人工方案比较。",
      "先用匿名订单和作业录像做离线研究。涉及真机的试点由场地方专业人员评估和组织。以上仓库为研讨假设。"
    ]
  ],
  problems: [
    {
      title: "混装箱里，哪类货最值得先做？",
      short: "先选择一类高频商品，比较人工分格、条码提示与视觉抓取的首次正确放置率。",
      users: "拣货员、复核员、仓库运营主管",
      assumption: "混装定位是主要瓶颈，自动化的额外收益足以覆盖改造成本。",
      questions: [
        "遮挡、反光和相似包装各占多少错件？",
        "先改料箱能节省多少时间？",
        "什么比例的破损会让试点终止？"
      ],
      cardIds: [
        "cliport",
        "r3m",
        "act"
      ]
    },
    {
      title: "换新品要花几天？",
      short: "追踪一次换款，从收集示范到通过新旧商品联合验收，比较新增工时。",
      users: "新品运营、集成工程师、现场培训员",
      assumption: "复用已有示范能缩短上线周期，并维持旧商品的操作表现。",
      questions: [
        "新品有多少没见过的材质？",
        "谁负责采集和复核示范？",
        "旧品表现下降多少需要回退？"
      ],
      cardIds: [
        "droid",
        "octo",
        "libero"
      ]
    },
    {
      title: "异常接管会吃掉多少收益？",
      short: "按整班记录错抓、停顿与人工恢复，把接管排队时间计入每件成本。",
      users: "值班主管、设备服务商、采购负责人",
      assumption: "高峰时异常足够分散，一名值守人员能及时帮助多个工位。",
      questions: [
        "接管请求会同时到来吗？",
        "从报警到恢复的第 95 百分位耗时是多少？",
        "按合格件收费时谁承担损耗？"
      ],
      cardIds: [
        "saycan",
        "openvla",
        "simpler"
      ]
    }
  ],
  promptGroups: [
    {
      title: "客户到底卡在哪一步？",
      label: "01 / 现场流程",
      questions: [
        "谁负责扫码复核，谁负责处理退货？",
        "按商品类型拆开每段等待时间，哪段最慢？",
        "换料箱或条码提示能否解决同一问题？"
      ]
    },
    {
      title: "模型看到了哪些货？",
      label: "02 / 数据覆盖",
      questions: [
        "新品、反光袋、遮挡件各占多少？",
        "训练集和测试集是否共享同一段视频？",
        "谁能授权使用仓内录像，如何遮蔽面单？"
      ]
    },
    {
      title: "怎么定义成功一次？",
      label: "03 / 动作与核验",
      questions: [
        "掉落后重抓如何记账？",
        "拿对商品却放错筐算什么？",
        "怎样独立核验数量、规格和破损？"
      ]
    },
    {
      title: "遇到例外怎么办？",
      label: "04 / 异常接管",
      questions: [
        "何时停止自动尝试并交给现场人员？",
        "高峰时谁响应，等待多长？",
        "现场负责人如何决定暂停和恢复试点？"
      ]
    },
    {
      title: "客户愿意为哪项结果付费？",
      label: "05 / 商业验证",
      questions: [
        "按设备租赁还是按合格件付费？",
        "将维修和人工接管算进去还划算吗？",
        "用哪项整班数据决定是否续约？"
      ]
    }
  ],
  benchmark: {
    title: "同一仿真基准下，换物体和换目标谁更难？",
    note: "OpenVLA 附录 E 表 12。各任务组每种方法按 3 个随机种子、每个种子 500 次试验统计。数值为成功率均值 ± 标准误，单位 %。训练起点不同，仿真成绩不能换算为仓库吞吐量。",
    headers: [
      "方法",
      "空间布局",
      "物体变化",
      "目标变化",
      "长任务",
      "平均"
    ],
    rows: [
      [
        "Diffusion Policy 从头训练",
        "78.3 ± 1.1",
        "92.5 ± 0.7",
        "68.3 ± 1.2",
        "50.5 ± 1.3",
        "72.4 ± 0.7"
      ],
      [
        "Octo 微调",
        "78.9 ± 1.0",
        "85.7 ± 0.9",
        "84.6 ± 0.9",
        "51.1 ± 1.3",
        "75.1 ± 0.6"
      ],
      [
        "OpenVLA 微调",
        "84.7 ± 0.9",
        "88.4 ± 0.8",
        "79.2 ± 1.0",
        "53.7 ± 1.3",
        "76.5 ± 0.6"
      ]
    ],
    sourceIds: [
      "R16",
      "R14"
    ]
  },
  sources: [
    {id:'G01',title:'2F Adaptive Grippers · Product Catalogue',publisher:'Robotiq',year:'2021',kind:'厂商资料',url:'https://distributors.robotiq.com/hubfs/Robotiq%20Kits%20for%20Partners/UR%20Robotiq%20Kit%20for%20Partners/Robotiq%20Essentials/Catalogue/Robotiq%20Product%20Catalogue_2021_10.pdf#page=12'},
    {
      id: "R1",
      title: "CLIPort: What and Where Pathways for Robotic Manipulation",
      publisher: "Mohit Shridhar 等 · arXiv",
      year: "2021",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2109.12098"
    },
    {
      id: "R2",
      title: "R3M: A Universal Visual Representation for Robot Manipulation",
      publisher: "Suraj Nair 等 · arXiv",
      year: "2022",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2203.12601"
    },
    {
      id: "R3",
      title: "Do As I Can, Not As I Say: Grounding Language in Robotic Affordances",
      publisher: "Michael Ahn 等 · arXiv",
      year: "2022",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2204.01691"
    },
    {
      id: "R4",
      title: "RT-1: Robotics Transformer for Real-World Control at Scale",
      publisher: "Anthony Brohan 等 · arXiv",
      year: "2022",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2212.06817"
    },
    {
      id: "R5",
      title: "RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control",
      publisher: "Anthony Brohan 等 · arXiv",
      year: "2023",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2307.15818"
    },
    {
      id: "R6",
      title: "OpenVLA: An Open-Source Vision-Language-Action Model",
      publisher: "Moo Jin Kim 等 · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2406.09246"
    },
    {
      id: "R7",
      title: "DROID: A Large-Scale In-The-Wild Robot Manipulation Dataset",
      publisher: "Alexander Khazatsky 等 · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2403.12945"
    },
    {
      id: "R8",
      title: "Open X-Embodiment: Robotic Learning Datasets and RT-X Models",
      publisher: "Open X-Embodiment Collaboration · arXiv",
      year: "2023",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2310.08864"
    },
    {
      id: "R9",
      title: "Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware",
      publisher: "Tony Z. Zhao 等 · arXiv",
      year: "2023",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2304.13705"
    },
    {
      id: "R10",
      title: "Mobile ALOHA: Learning Bimanual Mobile Manipulation with Low-Cost Whole-Body Teleoperation",
      publisher: "Zipeng Fu 等 · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2401.02117"
    },
    {
      id: "R11",
      title: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion",
      publisher: "Cheng Chi 等 · arXiv",
      year: "2023",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2303.04137"
    },
    {
      id: "R12",
      title: "π₀: A Vision-Language-Action Flow Model for General Robot Control",
      publisher: "Kevin Black 等 · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2410.24164"
    },
    {
      id: "R13",
      title: "Octo: An Open-Source Generalist Robot Policy",
      publisher: "Octo Model Team · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2405.12213"
    },
    {
      id: "R14",
      title: "LIBERO: Benchmarking Knowledge Transfer for Lifelong Robot Learning",
      publisher: "Bo Liu 等 · arXiv",
      year: "2023",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2306.03310"
    },
    {
      id: "R15",
      title: "Evaluating Real-World Robot Manipulation Policies in Simulation",
      publisher: "Xuanlin Li 等 · arXiv",
      year: "2024",
      kind: "论文原稿",
      url: "https://arxiv.org/abs/2405.05941"
    },
    {
      id: "R16",
      title: "OpenVLA · 附录 E，表 12 与评估协议",
      publisher: "Kim 等 · arXiv",
      year: "2024",
      kind: "基准原表",
      url: "https://arxiv.org/html/2406.09246v3"
    }
  ],
  cards: [
    {
      id: 'gripper', category: '末端执行器', title: '双指自适应夹爪', subtitle: '包装尺寸与夹取方式',
      summary: '机械臂把末端执行器送到目标位置，夹爪决定能否稳定接触货物。先按包装宽度、易损性和可接触表面划分商品。',
      facts: [{label:'2F-85 行程',value:'85 mm'},{label:'2F-140 行程',value:'140 mm'}],
      limitations: ['目录行程只描述开合范围，无法反映软包装变形或堆叠遮挡。'],
      venture: '给仓库做可抓取商品筛选，用实测破损和重试率决定哪些订单交给人工。',
      notConclude: '开口更大不能推出吞吐更高。', prompts: ['哪些包装会打滑？','把人工接管算入后还有多少收益？'], sourceIds:['G01'],
    },
    {
      id: "cliport",
      category: "视觉定位",
      title: "CLIPort",
      subtitle: "识别目标与定位落点",
      summary: "语义通路理解要拿什么，空间通路估计在哪里取放。把商品选错和位置选错分开记录。",
      facts: [
        {
          label: "研究输入",
          value: "图像与语言"
        },
        {
          label: "关注输出",
          value: "抓取点与放置点"
        }
      ],
      limitations: [
        "俯视图可能看不到侧面规格。"
      ],
      venture: "开发错件回放工具，定位识别和放置各自的损失。",
      notConclude: "选对位置不能证明包装完好。",
      prompts: [
        "两种规格只差一行小字怎么办？",
        "换筐位后哪类错误增多？"
      ],
      sourceIds: [
        "R1"
      ]
    },
    {
      id: "r3m",
      category: "视觉定位",
      title: "R3M",
      subtitle: "从人类视频学习视觉特征",
      summary: "先通过人类活动视频学习场景特征，再用机器人示范学习动作。可用相同示范量比较视觉编码器。",
      facts: [
        {
          label: "研究输入",
          value: "人类活动视频"
        },
        {
          label: "关注输出",
          value: "视觉特征"
        }
      ],
      limitations: [
        "手持视角和仓库固定视角存在差异。"
      ],
      venture: "用少量新品录像评估迁移价值。",
      notConclude: "人类拿得稳不代表夹具能拿稳。",
      prompts: [
        "换光照后表现怎样？",
        "多少示范能达到同一门槛？"
      ],
      sourceIds: [
        "R2"
      ]
    },
    {
      id: "saycan",
      category: "任务规划",
      title: "SayCan",
      subtitle: "从候选技能中挑选可行步骤",
      summary: "把语言模型判断的任务相关性与机器人完成技能的可行性结合，选出下一步。",
      facts: [
        {
          label: "研究输入",
          value: "高层目标与当前状态"
        },
        {
          label: "关注输出",
          value: "已学技能"
        }
      ],
      limitations: [
        "技能库中缺失的操作无法凭语言补齐。"
      ],
      venture: "做工位能力清单，让不支持的订单提前分流。",
      notConclude: "可行性分数不能充当安全认证。",
      prompts: [
        "两项技能都低分时怎么办？",
        "谁来维护技能库？"
      ],
      sourceIds: [
        "R3"
      ]
    },
    {
      id: "rt",
      category: "任务规划",
      title: "RT-1 与 RT-2",
      subtitle: "从机器人示范到视觉语言迁移",
      summary: "RT-1 从多任务真实操作学习控制，RT-2 将机器人动作表示为符号，与视觉语言任务联合训练。",
      facts: [
        {
          label: "研究输入",
          value: "图像与指令"
        },
        {
          label: "关注输出",
          value: "动作符号"
        }
      ],
      limitations: [
        "熟悉物体的词义和具备处理该物体的动作经验有差距。"
      ],
      venture: "将商品别名和包装变化拆成两套验收题。",
      notConclude: "语义推理不能替代订单系统的身份核验。",
      prompts: [
        "换商品别名后会抓错吗？",
        "模糊指令如何交给人确认？"
      ],
      sourceIds: [
        "R4",
        "R5"
      ]
    },
    {
      id: "openvla",
      category: "任务规划",
      title: "OpenVLA",
      subtitle: "图像和语言直接生成动作",
      summary: "模型从观察图像和任务文字预测动作序列中的离散符号。用同一张图替换订单描述，能检验是否真正参考指令。",
      facts: [
        {
          label: "研究输入",
          value: "图像与自然语言"
        },
        {
          label: "关注输出",
          value: "离散动作符号"
        }
      ],
      limitations: [
        "相邻商品外形接近时仍需额外核验。"
      ],
      venture: "为多品种拣选设计成对指令测试。",
      notConclude: "仿真平均成功率无法预测真实退货率。",
      prompts: [
        "更换目标后抓取点改变了吗？",
        "怎样发现模型忽略指令？"
      ],
      sourceIds: [
        "R6",
        "R16"
      ]
    },
    {
      id: "droid",
      category: "数据采集",
      title: "DROID",
      subtitle: "记录多场地真实操作",
      summary: "多地点采集的机器人轨迹允许按现场条件检验模型。给每批仓内示范标上工位、材质和异常原因。",
      facts: [
        {
          label: "研究输入",
          value: "真实机器人示范"
        },
        {
          label: "关注输出",
          value: "多场景轨迹"
        }
      ],
      limitations: [
        "公开数据的商品分布与目标仓库可能不同。"
      ],
      venture: "提供新品示范采集和质量复核服务。",
      notConclude: "轨迹总数无法说明罕见故障覆盖度。",
      prompts: [
        "哪类失败从未被记录？",
        "如何划分外部测试仓？"
      ],
      sourceIds: [
        "R7"
      ]
    },
    {
      id: "octo",
      category: "数据采集",
      title: "Octo",
      subtitle: "跨设备数据与策略微调",
      summary: "Open X-Embodiment 汇集多类机器人经验。Octo 使用跨设备数据预训练，再适配新观察和动作空间。",
      facts: [
        {
          label: "研究输入",
          value: "多机器人轨迹"
        },
        {
          label: "关注输出",
          value: "面向新设备的策略"
        }
      ],
      limitations: [
        "设备的相机位置、动作范围和控制频率不同。"
      ],
      venture: "以达到相同验收线的调试工时给适配服务定价。",
      notConclude: "共享数据无法消除现场调试。",
      prompts: [
        "新夹具需要多少示范？",
        "如何固定对照组训练预算？"
      ],
      sourceIds: [
        "R8",
        "R13",
        "R16"
      ]
    },
    {
      id: "act",
      category: "动作控制",
      title: "ALOHA 与 ACT",
      subtitle: "双臂遥操作与动作分块",
      summary: "通过人类遥操作采集双臂示范。ACT 一次预测一段动作，通过时间集成协调重叠预测。",
      facts: [
        {
          label: "研究输入",
          value: "双臂操作示范"
        },
        {
          label: "关注输出",
          value: "多步关节动作"
        }
      ],
      limitations: [
        "长动作段可能来不及响应包装滑动。"
      ],
      venture: "验证固定工位中一手扶袋、一手取件的价值。",
      notConclude: "实验室精细操作不能证明整班可靠性。",
      prompts: [
        "单臂加治具能否替代双臂？",
        "训练数据包含滑脱吗？"
      ],
      sourceIds: [
        "R9"
      ]
    },
    {
      id: "mobile",
      category: "动作控制",
      title: "Mobile ALOHA",
      subtitle: "把移动底盘加入双臂操作",
      summary: "全身遥操作让示范同时覆盖底盘和双臂。将到达工位、对准和操作分别计时，判断移动是否有价值。",
      facts: [
        {
          label: "研究输入",
          value: "移动与双臂示范"
        },
        {
          label: "关注输出",
          value: "全身动作"
        }
      ],
      limitations: [
        "行走和等待会挤占有效作业时间。"
      ],
      venture: "比较移动到货架与货箱送到固定工位的成本。",
      notConclude: "移动演示不能证明适合人车混行现场。",
      prompts: [
        "每单有多少时间用于移动？",
        "通道拥堵如何影响等待？"
      ],
      sourceIds: [
        "R10"
      ]
    },
    {
      id: "diffusion",
      category: "动作控制",
      title: "Diffusion Policy",
      subtitle: "用去噪生成多步动作",
      summary: "通过条件去噪生成可能的动作轨迹，执行一部分后结合新观察重新规划。可比较左右绕行两种示范。可与 π₀ 的流匹配路线对照生成机制。",
      facts: [
        {
          label: "研究输入",
          value: "视觉观察与噪声"
        },
        {
          label: "关注输出",
          value: "连续动作段"
        }
      ],
      limitations: [
        "生成和重规划需要时间。"
      ],
      venture: "对柔性包装开展多种抓法的离线评估。",
      notConclude: "动作平滑不代表物体未受损。",
      prompts: [
        "如何测量观察到执行的延迟？",
        "重复尝试是否影响节拍？"
      ],
      sourceIds: [
        "R11",
        "R16",
        "R12"
      ]
    },
    {
      id: "libero",
      category: "评估验证",
      title: "LIBERO",
      subtitle: "区分换位置、换物体和换目标",
      summary: "在模拟环境中按变化类型分组。用新品上线前后的同一批旧任务检查是否遗忘，另报新品成功率。",
      facts: [
        {
          label: "研究输入",
          value: "任务组与初始条件"
        },
        {
          label: "关注输出",
          value: "各组成功率"
        }
      ],
      limitations: [
        "模拟器难以完整呈现柔性包装的接触过程。"
      ],
      venture: "建立新品上线的回归测试服务。",
      notConclude: "独立微调成绩无法证明连续学习能力。",
      prompts: [
        "平均值掩盖了哪类失败？",
        "旧品测试是否固定初始条件？"
      ],
      sourceIds: [
        "R14",
        "R16"
      ]
    },
    {
      id: "simpler",
      category: "评估验证",
      title: "SIMPLER",
      subtitle: "检查仿真和真机是否一致",
      summary: "通过缩小视觉与控制差异，研究仿真评估能否反映真实设备上的策略表现。先看方法排序，再核对误差。",
      facts: [
        {
          label: "研究输入",
          value: "仿真与真机配对任务"
        },
        {
          label: "关注输出",
          value: "表现差距与排序"
        }
      ],
      limitations: [
        "更换设备后需要重新验证相关性。"
      ],
      venture: "在实体试点前筛选候选策略，节约占线时间。",
      notConclude: "排序一致也可能高估绝对成功率。",
      prompts: [
        "哪个场景出现排序反转？",
        "应保留哪些真实任务做校验？"
      ],
      sourceIds: [
        "R15"
      ]
    }
  ]
}
