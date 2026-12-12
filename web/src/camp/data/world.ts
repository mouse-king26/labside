import type { Material } from './types'

export const world: Material = {
  "background": [
    [
      "仓库换了包装，谁来承担试错成本？",
      "设想一家仓库准备把纸箱换成软袋。旧设备能否稳妥处理新包装？停线测试占用时间，直接上线又可能增加返工。今天的小组要为仓库主管设计一次上线前的验证。",
      "把现有试机流程画出来，圈出最贵的一步。以下仓库情境为假想案例。"
    ],
    [
      "世界模型预测什么？",
      "观察给出当前线索，动作描述准备怎样改变环境，模型推测之后可能出现的状态。同一动作可以产生多种结果。预测对象可以是图像，也可以是描述物体关系的一组数字。",
      "同一只箱子被挡住一半时，哪些信息只能从历史画面得到？"
    ],
    [
      "画面可信，决策也可信吗？",
      "生成模型能扩充候选场景，动作条件模型能推演不同选择。要支持采购决策，还需核对关键变量，例如物体是否移动到位、是否发生漏判。",
      "视频看起来很流畅，软袋却穿过了挡板。这样的片段能用于哪种测试？"
    ],
    [
      "给现有方案一次公平比较",
      "先让工程师用已有规则、历史回放或传统仿真筛选，再让新工具在相同条件下完成任务。测试批次独立保留，评价人员事先看不到推荐结果。",
      "把同一次拍摄的相邻帧拆到训练和测试两边，会高估哪些能力？"
    ],
    [
      "模型什么时候应该退出？",
      "遇到新材质、遮挡或异常机位，允许系统回答“需要现场验证”。把漏判损失、复核工时、算力和补采费用一起计入成本。",
      "如果几乎每次都得人工复核，客户还会为什么付费？"
    ]
  ],
  "problems": [
    {
      "title": "补齐罕见场景",
      "short": "软袋反光、遮挡和堆叠的样本少，能否用合成素材减少补拍？",
      "users": "视觉测试工程师、数据采购负责人",
      "assumption": "合成素材能降低每个有效场景的总成本，并改善真实留出集上的漏判表现。",
      "questions": [
        "哪些异常反复补拍？",
        "谁审核生成片段？",
        "怎样估算真实样本增益？"
      ],
      "cardIds": [
        "cosmos",
        "genie",
        "droid"
      ]
    },
    {
      "title": "筛选候选动作",
      "short": "更换包装后，能否从多套操作方案中选出优先试机的两套？",
      "users": "工位调试工程师、设备集成商",
      "assumption": "预测排序与实测足够接近，能减少无效试机。",
      "questions": [
        "什么叫放置成功？",
        "如何构造相同起点？",
        "哪些动作不能交给模型筛选？"
      ],
      "cardIds": [
        "dinowm",
        "vjepa",
        "planet"
      ]
    },
    {
      "title": "识别必须复测的变化",
      "short": "换班或移动相机后，怎样判断旧测试结论是否仍适用？",
      "users": "仓库质量经理、现场验收负责人",
      "assumption": "新系统能比固定复测规则更早发现失效，同时控制误报。",
      "questions": [
        "谁签字放行？",
        "哪些变化有历史记录？",
        "漏过一次失败的成本多大？"
      ],
      "cardIds": [
        "simpler",
        "dino",
        "memory"
      ]
    }
  ],
  "cards": [
    {
      "id": "memory",
      "category": "状态表征",
      "title": "World Models",
      "subtitle": "把历史画面压缩成记忆",
      "summary": "只看一帧，无法区分箱子正在靠近还是离开。视觉编码器压缩画面，循环模型结合过去和动作预测下一步，控制器据此做选择。",
      "facts": [
        {
          "label": "输入",
          "value": "视觉编码、时间记忆"
        },
        {
          "label": "输出",
          "value": "下一状态的可能分布"
        }
      ],
      "limitations": [
        "遮挡后物体可能丢失",
        "游戏画面与仓库监控差异大"
      ],
      "venture": "从历史录像中筛出需要人工复盘的片段。",
      "notConclude": "压缩后仍保留了所有关键细节。",
      "prompts": [
        "哪种小物体最容易被忽略？",
        "增加历史帧后漏判率有何变化？"
      ],
      "sourceIds": [
        "W1"
      ]
    },
    {
      "id": "dino",
      "category": "状态表征",
      "title": "DINOv2",
      "subtitle": "给画面保留空间线索",
      "summary": "在图像上自监督学习特征。把画面分块，保留每一块的描述，可用于比较物体在局部区域的变化。",
      "facts": [
        {
          "label": "输入",
          "value": "静态图像"
        },
        {
          "label": "输出",
          "value": "全图或分块特征"
        }
      ],
      "limitations": [
        "本身不预测动作后果",
        "机位变化会影响特征距离"
      ],
      "venture": "先用相似画面检索做低成本对照。",
      "notConclude": "相似画面必然对应相同物理状态。",
      "prompts": [
        "透明包装如何识别？",
        "是否需要标定机位？"
      ],
      "sourceIds": [
        "W10",
        "W11"
      ]
    },
    {
      "id": "droid",
      "category": "状态表征",
      "title": "DROID",
      "subtitle": "记录操作前后发生了什么",
      "summary": "公开的多场景机械臂数据集把视觉观察和操作轨迹联系起来，适合讨论训练数据需要哪些字段。",
      "facts": [
        {
          "label": "输入",
          "value": "真实机械臂操作"
        },
        {
          "label": "输出",
          "value": "轨迹与多视角观察"
        }
      ],
      "limitations": [
        "不同设备动作定义有差异",
        "常见操作未必覆盖少见故障"
      ],
      "venture": "为客户建立录像与动作日志的同步检查服务。",
      "notConclude": "公开数据可以覆盖目标仓库。",
      "prompts": [
        "时间戳偏移会造成什么错误？",
        "怎样按场地隔离训练集和测试集？"
      ],
      "sourceIds": [
        "W12",
        "W13"
      ]
    },
    {
      "id": "genie",
      "category": "场景生成",
      "title": "Genie",
      "subtitle": "从视频学出交互选项",
      "summary": "从没有按键记录的视频里推断潜在动作，再根据动作逐帧生成可交互环境。",
      "facts": [
        {
          "label": "输入",
          "value": "无动作标签的视频"
        },
        {
          "label": "输出",
          "value": "可操控的画面序列"
        }
      ],
      "limitations": [
        "潜在动作没有现成的工程单位",
        "长序列可能偏离初始条件"
      ],
      "venture": "做异常处理培训原型，记录学员会如何选。",
      "notConclude": "画面里的移动距离就是实际位移。",
      "prompts": [
        "怎样定义正确选项？",
        "同一动作多次执行是否一致？"
      ],
      "sourceIds": [
        "W8"
      ]
    },
    {
      "id": "cosmos",
      "category": "场景生成",
      "title": "Cosmos",
      "subtitle": "生成罕见场景的候选样本",
      "summary": "平台涵盖视频整理、分词、预训练模型和后训练示例。可从同一机位构造不同外观的候选片段，供人工筛选。",
      "facts": [
        {
          "label": "输入",
          "value": "视频与生成条件"
        },
        {
          "label": "输出",
          "value": "合成场景素材"
        }
      ],
      "limitations": [
        "生成时可能改变物体身份",
        "复核和算力都产生成本"
      ],
      "venture": "按有效样本报价，对比补拍真实素材的成本。",
      "notConclude": "合成样本频率代表真实事故概率。",
      "prompts": [
        "如何发现穿模和物体消失？",
        "加入素材后真实测试集表现如何？"
      ],
      "sourceIds": [
        "W9",
        "W15"
      ]
    },
    {
      "id": "planet",
      "category": "动作预测",
      "title": "PlaNet",
      "subtitle": "先推演再选择一步",
      "summary": "从像素学习包含确定性记忆和随机状态的动态模型，预测多种动作序列的结果并选择下一步。",
      "facts": [
        {
          "label": "输入",
          "value": "图像、动作与奖励"
        },
        {
          "label": "输出",
          "value": "候选轨迹的预期回报"
        }
      ],
      "limitations": [
        "预测越远误差可能越大",
        "奖励设计影响选择"
      ],
      "venture": "给工位测试人员提供候选动作预筛选。",
      "notConclude": "预测回报高就一定能完成任务。",
      "prompts": [
        "预测几步时误差开始放大？",
        "重新观察一次能纠正多少偏差？"
      ],
      "sourceIds": [
        "W2"
      ]
    },
    {
      "id": "dinowm",
      "category": "动作预测",
      "title": "DINO-WM",
      "subtitle": "用目标照片约束推演",
      "summary": "从离线轨迹学习动作如何改变分块特征。规划时比较预测特征和目标特征的差距，寻找接近目标的动作序列。",
      "facts": [
        {
          "label": "输入",
          "value": "起点图、目标图及候选动作"
        },
        {
          "label": "输出",
          "value": "未来图像的特征"
        }
      ],
      "limitations": [
        "目标角度变化会影响距离",
        "仿真接触与真实摩擦存在差异"
      ],
      "venture": "测试包装调整前后物体定位方案的相对优劣。",
      "notConclude": "仿真成功率可直接用于客户合同。",
      "prompts": [
        "换成从未见过的形状会怎样？",
        "目标照片能表达力度限制吗？"
      ],
      "sourceIds": [
        "W10",
        "W11"
      ]
    },
    {
      "id": "vjepa",
      "category": "动作预测",
      "title": "V-JEPA 2-AC",
      "subtitle": "从观察视频到动作条件预测",
      "summary": "基础模型从超过百万小时互联网视频学习，再用少于 62 小时 DROID 机器人视频训练动作条件模型。作者在两个实验室演示机械臂抓放。",
      "facts": [
        {
          "label": "输入",
          "value": "观察、动作、目标图像"
        },
        {
          "label": "输出",
          "value": "候选动作后的潜在表征"
        }
      ],
      "limitations": [
        "后训练时长不含基础训练",
        "两间实验室无法代表全部工位"
      ],
      "venture": "为设备集成商预筛需要现场重测的场景。",
      "notConclude": "只要 62 小时数据就能从头训练系统。",
      "prompts": [
        "换相机后需补采多少样本？",
        "失败是否集中在某种材质？"
      ],
      "sourceIds": [
        "W13",
        "W12"
      ]
    },
    {
      "id": "dreamer",
      "category": "规划决策",
      "title": "DreamerV3",
      "subtitle": "在想象轨迹中练习策略",
      "summary": "模型先预测未来状态和奖励，再让策略在预测轨迹里学习。研究跨多个任务测试统一配置。",
      "facts": [
        {
          "label": "输入",
          "value": "真实交互经验"
        },
        {
          "label": "输出",
          "value": "可直接选择动作的策略"
        }
      ],
      "limitations": [
        "策略可能利用模型误差",
        "训练任务与现场目标不同"
      ],
      "venture": "在离线环境筛选调度规则，再与人工规则盲比。",
      "notConclude": "游戏成绩说明仓库吞吐提升。",
      "prompts": [
        "奖励是否遗漏破损成本？",
        "如何识别只在模型中有效的策略？"
      ],
      "sourceIds": [
        "W5",
        "W4",
        "W6"
      ]
    },
    {
      "id": "tdmpc",
      "category": "规划决策",
      "title": "TD-MPC2",
      "subtitle": "边观察边修正短期计划",
      "summary": "在压缩状态上搜索连续动作，结合短期奖励和后续价值估计，每轮根据新观察再次规划。",
      "facts": [
        {
          "label": "输入",
          "value": "状态和任务奖励"
        },
        {
          "label": "输出",
          "value": "当前周期的动作"
        }
      ],
      "limitations": [
        "在线搜索增加延迟",
        "缺少奖励信号时训练条件改变"
      ],
      "venture": "比较固定动作与滚动修正各自的时间成本。",
      "notConclude": "一组离线任务的结果代表全部在线控制能力。",
      "prompts": [
        "客户允许等待多久？",
        "超时后如何交还现有控制器？"
      ],
      "sourceIds": [
        "W7",
        "W11"
      ]
    },
    {
      "id": "muzero",
      "category": "规划决策",
      "title": "MuZero",
      "subtitle": "只预测决策要用的信息",
      "summary": "搜索树通过学习到的模型评估候选动作的奖励、价值和策略，无需逐像素重建未来画面。",
      "facts": [
        {
          "label": "输入",
          "value": "观察历史与候选动作"
        },
        {
          "label": "输出",
          "value": "动作分支的决策依据"
        }
      ],
      "limitations": [
        "棋类动作离散且边界清楚",
        "遗漏的成本不会自动进入目标"
      ],
      "venture": "将备选调度顺序限定为几条供主管比较。",
      "notConclude": "搜索结果能自动满足现场所有约束。",
      "prompts": [
        "哪些规则必须先排除候选项？",
        "增加搜索次数还值得等待吗？"
      ],
      "sourceIds": [
        "W3"
      ]
    },
    {
      "id": "simpler",
      "category": "验证评估",
      "title": "SIMPLER",
      "subtitle": "模拟排序能否预测实测排序",
      "summary": "研究对齐模拟与真实环境的视觉和控制差异，检查同一批策略在两个环境中的相对表现。直接学习动作的策略也可作为对照。",
      "facts": [
        {
          "label": "输入",
          "value": "相同任务的多套策略"
        },
        {
          "label": "输出",
          "value": "模拟与实测表现差异"
        }
      ],
      "limitations": [
        "校准场地可能无法代表新场地",
        "排序一致仍可能高估成功率"
      ],
      "venture": "交付一份模型适用场景清单，列出必须实测的例外。",
      "notConclude": "通过模拟即可跳过现场验收。",
      "prompts": [
        "排序颠倒发生在哪些条件下？",
        "谁负责更新校准数据？"
      ],
      "sourceIds": [
        "W15",
        "W14"
      ]
    }
  ],
  "sources": [
    {
      "id": "W1",
      "title": "World Models",
      "publisher": "Ha 与 Schmidhuber · arXiv",
      "year": "2018",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/1803.10122"
    },
    {
      "id": "W2",
      "title": "Learning Latent Dynamics for Planning from Pixels",
      "publisher": "Hafner 等 · arXiv",
      "year": "2018",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/1811.04551"
    },
    {
      "id": "W3",
      "title": "Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model",
      "publisher": "Schrittwieser 等 · arXiv",
      "year": "2019",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/1911.08265"
    },
    {
      "id": "W4",
      "title": "Mastering Atari with Discrete World Models",
      "publisher": "Hafner 等 · arXiv",
      "year": "2020",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2010.02193"
    },
    {
      "id": "W5",
      "title": "Dream to Control: Learning Behaviors by Latent Imagination",
      "publisher": "Hafner 等 · arXiv",
      "year": "2019",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/1912.01603"
    },
    {
      "id": "W6",
      "title": "Mastering Diverse Domains through World Models",
      "publisher": "Hafner 等 · arXiv",
      "year": "2023",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2301.04104"
    },
    {
      "id": "W7",
      "title": "TD-MPC2: Scalable, Robust World Models for Continuous Control",
      "publisher": "Hansen 等 · arXiv",
      "year": "2023",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2310.16828"
    },
    {
      "id": "W8",
      "title": "Genie: Generative Interactive Environments",
      "publisher": "Bruce 等 · arXiv",
      "year": "2024",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2402.15391"
    },
    {
      "id": "W9",
      "title": "Cosmos World Foundation Model Platform for Physical AI",
      "publisher": "NVIDIA · arXiv",
      "year": "2025",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2501.03575"
    },
    {
      "id": "W10",
      "title": "DINOv2: Learning Robust Visual Features without Supervision",
      "publisher": "Oquab 等 · arXiv",
      "year": "2023",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2304.07193"
    },
    {
      "id": "W11",
      "title": "DINO-WM: World Models on Pre-trained Visual Features enable Zero-shot Planning",
      "publisher": "Zhou 等 · arXiv",
      "year": "2024",
      "kind": "论文预印本",
      "url": "https://arxiv.org/html/2411.04983v1#S4.T1"
    },
    {
      "id": "W12",
      "title": "DROID: A Large-Scale In-The-Wild Robot Manipulation Dataset",
      "publisher": "Khazatsky 等 · arXiv",
      "year": "2024",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2403.12945"
    },
    {
      "id": "W13",
      "title": "V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning",
      "publisher": "Assran 等 · arXiv",
      "year": "2025",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2506.09985"
    },
    {
      "id": "W14",
      "title": "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion",
      "publisher": "Chi 等 · arXiv",
      "year": "2023",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2303.04137"
    },
    {
      "id": "W15",
      "title": "Evaluating Real-World Robot Manipulation Policies in Simulation",
      "publisher": "Li 等 · arXiv",
      "year": "2024",
      "kind": "论文预印本",
      "url": "https://arxiv.org/abs/2405.05941"
    }
  ],
  "promptGroups": [
    {
      "label": "数据来源",
      "title": "现场能记录什么？",
      "questions": [
        "谁有权提供录像？",
        "动作和画面如何同步？",
        "新包装批次是否独立留出？"
      ]
    },
    {
      "label": "预测目标",
      "title": "预测对了什么才算有用？",
      "questions": [
        "需要画面、位置还是排序？",
        "成功阈值由谁定义？",
        "多步误差如何记录？"
      ]
    },
    {
      "label": "对照实验",
      "title": "现有方法表现怎样？",
      "questions": [
        "人工筛选需要多久？",
        "各组试机预算一致吗？",
        "失败案例是否完整计入？"
      ]
    },
    {
      "label": "失效处理",
      "title": "哪些情况必须人工接手？",
      "questions": [
        "遮挡时如何识别信息不足？",
        "换机位需要重新校准吗？",
        "复测结果由谁复核？"
      ]
    },
    {
      "label": "商业验证",
      "title": "客户愿意为哪项结果付费？",
      "questions": [
        "扣除补采和算力后节约多少？",
        "试点由哪个部门出资？",
        "什么结果会让双方停止试点？"
      ]
    }
  ],
  "benchmark": {
    "title": "相同离线规划实验中，不同任务会改变排序吗？",
    "note": "DINO-WM 原文 v1 表 1。前三项各抽取 50 对起点和目标，展示成功率，越高越好。后两项各 10 例，展示形状差异的 Chamfer 距离，越低越好。实验缺少奖励信号，对 TD-MPC2 不利。各列单独比较，不能推算真实仓库收益。",
    "headers": [
      "模型",
      "迷宫 ↑",
      "推 T 块 ↑",
      "穿墙门 ↑",
      "绳索 ↓",
      "颗粒 ↓"
    ],
    "rows": [
      [
        "IRIS",
        "74%",
        "32%",
        "4%",
        "1.11",
        "0.37"
      ],
      [
        "DreamerV3",
        "100%",
        "4%",
        "100%",
        "2.49",
        "1.05"
      ],
      [
        "TD-MPC2",
        "0%",
        "0%",
        "0%",
        "2.52",
        "1.21"
      ],
      [
        "DINO-WM",
        "98%",
        "90%",
        "96%",
        "0.41",
        "0.26"
      ]
    ],
    "sourceIds": [
      "W11"
    ]
  }
}
