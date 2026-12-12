import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDown, ArrowUpRight, BookOpen, BrainCircuit,
  Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink,
  FileText, FlaskConical, HeartPulse, Layers3, Menu, Microchip, Plus, Printer,
  Radio, RotateCcw, Search, ShieldAlert, Timer, Users, Wifi, X, Zap,
} from 'lucide-react'
import { algorithmRows, cards, problems, promptGroups, sources, type Category, type TechCard } from './material'
import base from './index.css?inline'
import styles from './App.css?inline'
import { Link } from 'react-router-dom'

const categories: Category[] = ['全部', '解码算法', '非植入采集', '植入边界', '反馈执行', '无线与边缘']

const categoryIcons = {
  '解码算法': BrainCircuit,
  '非植入采集': Radio,
  '植入边界': Microchip,
  '反馈执行': Zap,
  '无线与边缘': Wifi,
}

type CanvasData = {
  problem: string
  user: string
  solution: string
  alternative: string
  evidence: string
  risk: string
  test: string
}

const emptyCanvas: CanvasData = {
  problem: '', user: '', solution: '', alternative: '', evidence: '', risk: '', test: '',
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function SectionTitle({ eyebrow, title, intro, side }: { eyebrow: string; title: string; intro?: string; side?: React.ReactNode }) {
  return (
    <div className="section-title">
      <div>
        <div className="eyebrow"><span />{eyebrow}</div>
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {side && <div className="section-side">{side}</div>}
    </div>
  )
}

function LoopDiagram() {
  const nodes = [
    { x: 90, y: 92, label: '感知', sub: 'EEG', n: '01' },
    { x: 295, y: 45, label: '解码', sub: 'DECODE', n: '02' },
    { x: 430, y: 174, label: '反馈', sub: 'ACT', n: '03' },
    { x: 312, y: 306, label: '观察', sub: 'OBSERVE', n: '04' },
    { x: 104, y: 260, label: '调整', sub: 'ADAPT', n: '05' },
  ]
  return (
    <div className="loop-wrap" aria-label="感知、解码、反馈、观察、调整组成的闭环">
      <svg className="loop-lines" viewBox="0 0 520 360" fill="none" aria-hidden="true">
        <path d="M116 75C176 25 244 14 291 33M326 50C384 76 417 117 430 151M431 203C415 253 369 289 334 302M278 311C214 313 151 294 125 275M82 234C55 180 59 132 79 108" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" />
        <path d="M287 28l9 5-8 7M435 144l-4 11-7-9M341 294l-10 9-2-12M131 266l-9 12 12 2M69 114l11-11 4 12" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="258" cy="174" r="82" stroke="currentColor" strokeOpacity=".12" />
        <circle cx="258" cy="174" r="56" stroke="currentColor" strokeOpacity=".12" />
      </svg>
      <div className="loop-core"><BrainCircuit size={34} strokeWidth={1.3} /><strong>闭环</strong><span>CLOSED LOOP</span></div>
      {nodes.map((node) => (
        <div className="loop-node" key={node.n} style={{ left: `${(node.x / 520) * 100}%`, top: `${(node.y / 360) * 100}%` }}>
          <span>{node.n}</span><strong>{node.label}</strong><small>{node.sub}</small>
        </div>
      ))}
      <div className="loop-caption"><span className="live-dot" />技术只是链条中的一环</div>
    </div>
  )
}

function TechModal({ card, onClose, selected, onToggle }: { card: TechCard; onClose: () => void; selected: boolean; onToggle: () => void }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const cardSources = sources.filter((source) => card.sourceIds.includes(source.id))
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="tech-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-topline" style={{ background: card.accent }} />
        <header className="modal-header">
          <div><span className="tech-index">{card.index} / {card.category}</span><h3 id="modal-title">{card.title}</h3><p>{card.subtitle}</p></div>
          <button className="icon-button" onClick={onClose} aria-label="关闭技术卡"><X size={21} /></button>
        </header>
        <div className="modal-scroll">
          <p className="modal-lead">{card.summary}</p>
          <div className="fact-grid">
            {card.facts.map((fact) => <div className="fact" key={fact.label}><span>{fact.label}</span><strong>{fact.value}</strong></div>)}
          </div>
          <div className="modal-section">
            <h4><ShieldAlert size={17} />不足与边界</h4>
            <ul className="boundary-list">{card.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="modal-two-col">
            <div className="modal-section venture-box"><h4><FlaskConical size={17} />创业启发</h4><p>{card.venture}</p></div>
            <div className="modal-section stop-box"><h4><X size={17} />不能推出什么</h4><p>{card.notConclude}</p></div>
          </div>
          <div className="modal-section">
            <h4><Circle size={17} />带着这些问题继续检索</h4>
            <ol className="prompt-list">{card.prompts.map((item) => <li key={item}>{item}</li>)}</ol>
          </div>
          {card.category === '解码算法' && (
            <div className="modal-section benchmark-in-modal">
              <h4><Layers3 size={17} />同一篇论文中的横向对照</h4>
              <p>BCI Competition IV-2a：9 名受试者、22 通道、250 Hz、四类运动想象。仅用于同表工程比较，不是临床排行榜。</p>
              <div className="table-scroll"><table><thead><tr><th>模型</th><th>准确率</th><th>参数量</th><th>计算量</th><th>特征图</th></tr></thead><tbody>{algorithmRows.map((row) => <tr key={row[0]} className={row[0]?.includes(card.title) ? 'highlight-row' : ''}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
            </div>
          )}
          <div className="modal-section source-block">
            <h4><BookOpen size={17} />原始来源</h4>
            {cardSources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>{source.id} · {source.kind}</span><strong>{source.title}</strong><ExternalLink size={15} /></a>)}
          </div>
        </div>
        <footer className="modal-footer">
          <span>{selected ? '已加入小组研读清单' : '每组选择 2–3 张深读'}</span>
          <button className={selected ? 'button secondary' : 'button primary'} onClick={onToggle}>{selected ? <Check size={17} /> : <Plus size={17} />}{selected ? '已加入方案' : '加入研读清单'}</button>
        </footer>
      </section>
    </div>
  )
}

export default function Workshop({ username }: { username: string }) {
  const prefix = JSON.stringify(username) + ":"
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [category, setCategory] = useState<Category>('全部')
  const [query, setQuery] = useState('')
  const [activeCard, setActiveCard] = useState<TechCard | null>(null)
  const [selectedCards, setSelectedCards] = useState<string[]>(() => readStorage(prefix + 'bci-selected-cards', ['eeg-tcnet', 'fes']))
  const [problemId, setProblemId] = useState<string>(() => readStorage(prefix + 'bci-problem-id', 'P1'))
  const [openPrompt, setOpenPrompt] = useState('hardware')
  const [checkedPrompts, setCheckedPrompts] = useState<string[]>([])
  const [canvas, setCanvas] = useState<CanvasData>(() => readStorage(prefix + 'bci-venture-canvas', emptyCanvas))
  const [saved, setSaved] = useState(false)
  const [clearConfirm, setClearConfirm] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showBenchmark, setShowBenchmark] = useState(false)

  const currentProblem = problems.find((problem) => problem.id === problemId) ?? problems[0]!
  const chosenCards = cards.filter((card) => selectedCards.includes(card.id))
  const filteredCards = useMemo(() => cards.filter((card) => {
    const inCategory = category === '全部' || card.category === category
    const haystack = `${card.title}${card.subtitle}${card.summary}${card.category}`.toLowerCase()
    return inCategory && haystack.includes(query.toLowerCase())
  }), [category, query])

  useEffect(() => { localStorage.setItem(prefix + 'bci-selected-cards', JSON.stringify(selectedCards)) }, [selectedCards])
  useEffect(() => { localStorage.setItem(prefix + 'bci-problem-id', JSON.stringify(problemId)) }, [problemId])
  useEffect(() => {
    localStorage.setItem(prefix + 'bci-venture-canvas', JSON.stringify(canvas))
    setSaved(true)
    const timer = window.setTimeout(() => setSaved(false), 900)
    return () => window.clearTimeout(timer)
  }, [canvas])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])

  const toggleCard = (id: string) => {
    if (selectedCards.includes(id)) {
      setSelectedCards(selectedCards.filter((cardId) => cardId !== id))
      return
    }
    if (selectedCards.length >= 3) {
      setToast('每组最多深读 3 张，请先移除一张。')
      return
    }
    setSelectedCards([...selectedCards, id])
    setToast('已加入小组研读清单')
  }

  const updateCanvas = (key: keyof CanvasData, value: string) => setCanvas({ ...canvas, [key]: value })
  const importProblem = () => {
    const technologies = chosenCards.map((card) => `${card.title}（${card.subtitle}）`).join(' + ')
    setCanvas({
      ...canvas,
      problem: `${currentProblem.title}\n${currentProblem.short}`,
      user: currentProblem.users,
      solution: technologies ? `技术组合：${technologies}\n闭环：` : canvas.solution,
      risk: currentProblem.assumption,
    })
    setToast('已带入问题、用户和技术组合')
  }
  const clearCanvas = () => {
    setCanvas(emptyCanvas)
    setClearConfirm(false)
    setToast('画布已清空')
  }
  const printCanvas = () => {
    document.body.classList.add('print-canvas')
    window.print()
    window.setTimeout(() => document.body.classList.remove('print-canvas'), 300)
  }
  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  return (
    <div className="app-shell">
      <title>Labside · 脑机接口创业研讨</title>
      <style>{base + styles}</style>
      <header className="site-header">
        <button className="brand" onClick={() => goTo('top')} aria-label="返回顶部">
          <span className="brand-mark"><BrainCircuit size={23} strokeWidth={1.6} /></span>
          <span>Lab<span>side</span><small>科技成果转化实验室</small></span>
        </button>
        <nav className={mobileMenu ? 'main-nav is-open' : 'main-nav'} aria-label="页面导航">
          {[['background', '背景'], ['problems', '选题'], ['library', '技术'], ['reading', '研读'], ['prompts', '质询'], ['canvas', '方案'], ['sources', '来源']].map(([id, label], index) => (
            <button key={id} onClick={() => goTo(id!)}><span>0{index + 1}</span>{label}</button>
          ))}
        </nav>
        <Link className="back-card" to="/">← 身份卡</Link>
        <button className="mobile-menu icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="打开导航">{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
      </header>

      <main>
        <section className="hero page-width" id="top">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-overline">Labside</div>
              <h1>脑机接口，<br />离<span>创业</span>有多远？</h1>
              <p>当患者尝试抬手，设备读到了脑信号，下一步呢？从脑卒中后的上肢康复出发，一起找出值得动手验证的创业机会。</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => goTo('background')}>
                  开始研讨 <ChevronRight size={17} />
                </button>
                <button className="text-button" onClick={() => goTo('library')}>浏览技术卡<ArrowUpRight size={17} /></button>
              </div>
            </div>
            <LoopDiagram />
          </div>
          <div className="event-intro">
            <h2>活动介绍</h2>
            <p>每组 6–8 人，先选一个康复场景中的具体困难，再挑选技术卡，轮流用 60 秒讲解证据与局限。最后在创业画布上写下方案，以及能推翻它的一次小实验。</p>
            <button className="text-button" onClick={() => goTo('background')}>进入共享背景<ArrowDown size={17} /></button>
          </div>
          <div className="hero-stats">
            <div><strong>01</strong><span>份共享背景<small>建立共同语境</small></span></div>
            <div><strong>{cards.length}</strong><span>张技术证据卡<small>事实与边界并列</small></span></div>
            <div><strong>2–3</strong><span>张小组深读<small>由成员领读讲解</small></span></div>
            <div><strong>01</strong><span>个创业方案<small>明确最危险假设</small></span></div>
          </div>
        </section>

        <section className="brief-section" id="background">
          <div className="page-width">
            <SectionTitle eyebrow="01 / BACKGROUND" title="共享背景" intro="先共享背景，再讨论技术。本场聚焦脑卒中后上肢康复；以下问题线索是讨论起点，不是已经完成的用户访谈，真实需求与支付意愿都要再次验证。" side={<div className="edition-stamp">场景设定<br /><strong>神经康复</strong><span>STROKE / UPPER LIMB</span></div>} />
            <div className="application-tabs" aria-label="脑机接口应用方向">
              <span>疾病治疗</span><span>功能代偿</span><span className="active">神经康复<small>本场选定</small></span><span>神经功能调节</span>
            </div>
            <nav className="brief-contents" aria-label="共享背景目录">
              <span>背景导读</span>
              {[['stroke-basics', '01 认识脑卒中'], ['recovery', '02 如何恢复'], ['treatments', '03 治疗方案'], ['care-pathway', '04 服务流程'], ['pain-points', '05 现实问题']].map(([id, label]) => <button key={id} onClick={() => goTo(id!)}>{label}<ArrowDown size={13} /></button>)}
            </nav>

            <section className="stroke-basics" id="stroke-basics">
              <div className="subsection-heading"><span>01.1 / UNDERSTAND STROKE</span><h3>认识脑卒中</h3><p>脑部供血突然出问题，留下的却可能是一段长期生活。先分清疾病类型、急性期救治与后续康复。</p></div>
              <div className="stroke-definition">
                <div className="definition-main">
                  <p>脑卒中俗称“中风”，是脑部血管<strong>突然阻塞</strong>或<strong>破裂出血</strong>，导致脑组织受损的一类急性疾病。脑不同区域承担不同功能，因此损伤可能表现为一侧肢体无力或瘫痪、感觉异常、失语、吞咽困难、认知或情绪变化，而不只是“手不能动”。<a className="inline-source" href={sources.find((s) => s.id === 'S15')?.url} target="_blank" rel="noreferrer">CDC 简介<ArrowUpRight size={13} /></a></p>
                  <div className="stroke-types">
                    <article><span>类型 A / 血管堵塞</span><h4>缺血性脑卒中</h4><p>血栓或其他颗粒阻塞脑动脉，血流与氧供应中断。急性期可能采取静脉溶栓、血管内取栓及其他药物治疗，但必须由医生按时间、影像和适应证判断。</p></article>
                    <article><span>类型 B / 血管破裂</span><h4>出血性脑卒中</h4><p>脑内动脉渗漏或破裂，血液压迫并损伤脑组织。急性期可能需要控制出血、降低风险、药物、介入或手术治疗，路径与缺血性卒中不同。</p></article>
                  </div>
                </div>
                <aside className="emergency-note"><ShieldAlert size={25} /><span>先建立一条安全边界</span><h4>突然出现的脸歪、单侧手臂无力、言语不清，是急症信号。</h4><p>此时应立即联系当地急救服务，而不是等待康复训练或使用任何脑机接口设备。本材料只讨论后续康复，不提供诊断或急性期处置建议。</p></aside>
              </div>
              <div className="care-divide">
                <article><span>第一战场 / 急性期救治</span><h4>先挽救生命与可挽救的脑组织。</h4><p>重点是急诊识别、影像诊断、恢复血流或控制出血、处理并发症，以及后续二级预防。它回答的是：<strong>“怎样阻止损伤进一步扩大？”</strong></p><a href={sources.find((s) => s.id === 'S16')?.url} target="_blank" rel="noreferrer">CDC：卒中治疗<ArrowUpRight size={14} /></a></article>
                <article><span>第二战场 / 康复与长期生活</span><h4>再恢复功能、活动和生活参与。</h4><p>重点是多学科评估、目标设定、重复练习、并发症管理、辅助代偿、家庭与社会参与。它回答的是：<strong>“怎样在已有损伤基础上重新生活？”</strong></p><a href={sources.find((s) => s.id === 'S17')?.url} target="_blank" rel="noreferrer">NINDS：卒中后康复<ArrowUpRight size={14} /></a></article>
              </div>
            </section>

            <section className="recovery-block" id="recovery">
              <div className="subsection-heading"><span>01.2 / RECOVERY MECHANISMS</span><h3>恢复机制</h3><p>“恢复”不只有神经修复，也不等于回到卒中前的自己。恢复程度受伤灶位置与范围、年龄、基础疾病、初始严重程度、认知与情绪、训练剂量和社会支持等共同影响，不能把某个患者的恢复轨迹套用到所有人。</p></div>
              <div className="recovery-mechanisms">
                <article><span>01</span><h4>自然恢复</h4><p>卒中后的数周至数月，部分神经功能会自然改善，但幅度差异很大。因此研究一种新疗法时，必须设置合适对照，避免把自然恢复全部归功于设备。</p></article>
                <article><span>02</span><h4>功能重建</h4><p>有目标、渐进、重复的任务练习可促进神经可塑性，帮助重新组织运动控制。关键不是“重复得越多越好”，而是任务、剂量、主动参与和安全性与患者匹配。</p></article>
                <article><span>03</span><h4>功能代偿</h4><p>通过单手生活技巧、辅助器具、环境改造或照护策略完成活动。代偿不是“放弃恢复”，而是减少当下依赖、提高独立性与参与度。</p></article>
              </div>
              <div className="recovery-timeline">
                <div><span>急性期 / 住院早期</span><strong>稳定病情、筛查风险、尽早评估</strong><p>在医学安全前提下开始体位管理、功能评估与适当活动，同时预防吞咽、跌倒、皮肤等并发症。</p></div>
                <div><span>亚急性期 / 早期恢复阶段</span><strong>自然恢复与强化训练并行</strong><p>围绕个人目标开展多学科、任务导向训练，并根据耐受和进展不断调整。</p></div>
                <div><span>慢性期 / 长期生活阶段</span><strong>仍可改善，更强调活动与参与</strong><p>研究中常以卒中 6 个月后称为慢性期。它不代表“康复截止”，仍可训练功能、力量和日常活动。</p></div>
              </div>
              <div className="outcome-layers"><strong>评价方案时，分清三层结果：</strong><span><i>层 1</i>损伤与运动控制<small>肌力、关节活动、FMA-UE 等</small></span><ChevronRight size={19} /><span><i>层 2</i>活动能力<small>抓握、穿衣、进食、ARAT 等</small></span><ChevronRight size={19} /><span><i>层 3</i>生活参与<small>独立生活、家庭角色、社会参与</small></span></div>
            </section>

            <div className="brief-grid">
              <article className="brief-narrative">
                <div className="article-label">A / CLINICAL CONTEXT</div>
                <h3>康复闭环</h3>
                <p>脑卒中后，患者可能长期面临上肢无力、协同异常和日常活动受限。一次训练往往嵌在评估、目标设定、治疗师指导、重复练习、反馈和复评之中。BCI 的潜在价值，是识别运动意图，并在合适时刻把意图与视觉、机械或电刺激反馈配对。</p>
                <p>但一条能运行的闭环，仍要面对患者差异、跨日波动、电极准备、设备穿脱、异常停止、专业监督和结局评估。<strong>“信号被分类”与“功能得到改善”之间，还有一整条证据链。</strong></p>
                <div className="evidence-note"><FileText size={19} /><p>2025 年系统综述再评价纳入 18 篇综述：上肢结果总体积极，但长期效果、言语与下肢应用、方法学质量仍有限。它支持“值得探索”，不支持“疗效已经确定”。<a href={sources.find((s) => s.id === 'S09')?.url} target="_blank" rel="noreferrer">查看综述<ArrowUpRight size={14} /></a></p></div>
              </article>
              <aside className="stakeholder-panel">
                <div className="article-label">B / 利益相关者</div>
                {[
                  ['患者', '能否理解、愿意坚持、真正改善日常活动？', HeartPulse],
                  ['治疗师', '是否容易设置、能解释、可融入现有治疗？', Activity],
                  ['机构', '人员成本、周转、采购与合规是否可承受？', Layers3],
                  ['家庭', '照护者能否操作？异常时是否知道如何停止？', Users],
                ].map(([title, text, Icon]) => {
                  const RoleIcon = Icon as typeof HeartPulse
                  return <div className="stakeholder" key={title as string}><RoleIcon size={20} strokeWidth={1.5} /><div><strong>{title as string}</strong><p>{text as string}</p></div></div>
                })}
                <div className="assumption-tag">待访谈验证，不当成已知事实</div>
              </aside>
            </div>

            <section className="treatments-block" id="treatments">
              <div className="subsection-heading"><span>01.3 / EXISTING TREATMENTS</span><h3>治疗方案</h3><p>传统康复不是“旧方案”，新技术也不是“替代方案”。“传统／常规”指当前康复服务的基础，“现在的新方案”主要指在此之上增加的反馈、设备与服务方式。实际选择取决于患者目标、残余功能、禁忌证、当地指南和专业人员判断。</p></div>
              <div className="standard-care-grid">
                <article><span>常规基础 / PT</span><h4>物理治疗：重新获得运动能力</h4><p>包括关节活动、渐进肌力、姿势与平衡、坐站与移动，以及伸手、抓取等重复任务训练。现代实践强调<strong>主动参与、任务特异、渐进难度</strong>，不只是被动按摩或搬动肢体。</p><div><strong>解决什么</strong>无力、运动控制、平衡与活动受限。</div><div><strong>现实负担</strong>需要足量练习和治疗师持续评估；严重患者主动完成动作较困难。</div></article>
                <article><span>常规基础 / OT</span><h4>作业治疗：把能力用回生活</h4><p>围绕穿衣、进食、洗漱、家务、工作等真实活动训练，同时学习单手策略、使用辅助器具、改造环境。目标不只是“手动得更好”，而是<strong>患者能完成自己重视的事情</strong>。</p><div><strong>解决什么</strong>日常生活活动、独立性与社会参与。</div><div><strong>现实负担</strong>需要高度个体化；治疗室中的进步不一定自动迁移到家庭。</div></article>
                <article><span>常规基础 / 多学科</span><h4>医学管理与并发症处理</h4><p>医生、护士、物理与作业治疗师、言语治疗师、心理与营养等共同工作。还包括二级预防，以及痉挛、肩痛、吞咽、疲劳、认知和情绪等问题的识别与管理。</p><div><strong>解决什么</strong>影响安全、耐受和长期生活的复杂问题。</div><div><strong>现实负担</strong>任何只采集 EEG 的设备都无法独立承担这套服务。</div></article>
              </div>

              <div className="enhanced-care">
                <div className="article-label">现在常用或正在发展的补充方案 / 必须比较增量价值</div>
                <div className="treatment-table">
                  <div className="treatment-row treatment-head"><span>方案</span><span>怎么做</span><span>适合讨论的价值</span><span>局限与代价</span></div>
                  {[
                    ['强制性运动疗法（CIMT）', '限制健侧并集中练习患侧，把使用患肢带入日常任务。', '有一定腕、手指伸展能力者的主动使用与功能练习。', '有功能门槛；疲劳、依从性与跌倒等风险需评估。', '选择性常规'],
                    ['镜像疗法／运动想象', '借镜像视觉或心中模拟动作，配合常规康复练习。', '较低设备门槛的动作准备、注意和意图训练。', '需要理解指令与持续注意；不能把想象本身当作实际活动能力。', '辅助训练'],
                    ['FES／NMES／肌电反馈', '电刺激引发目标肌肉收缩，或用肌电信号提供生物反馈。', '在合适患者中辅助动作、肌力与任务练习。', '电极放置、剂量、皮肤和疲劳管理；常规 FES 与 BCI–FES 不能混为一谈。', '设备辅助'],
                    ['矫形器／机器人／VR', '提供支撑、重复动作、虚拟任务与视觉反馈。', '增加练习机会、辅助动作完成、提高任务趣味性。', '成本、体积、穿脱、校准与维护；不同指南和地区推荐并不完全相同。', '设备辅助'],
                    ['远程与居家康复', '通过视频、应用或传感器进行指导、记录和复评。', '延续训练、减少交通障碍、连接治疗师与家庭。', '设备与培训、数字鸿沟、异常监督、隐私和情绪监测不可省略。', '服务方式'],
                    ['BCI + FES／矫形器', '检测运动相关脑活动，在意图出现时触发电刺激或机械动作。', '为严重运动障碍者增加“意图—动作—感觉”配对反馈。', '准备与校准、跨日稳定、误触发、监督、样本与长期证据；不能替代常规康复。', '研究／特定产品'],
                  ].map((row) => <div className="treatment-row" key={row[0]}><span><small>{row[4]}</small><strong>{row[0]}</strong></span><span>{row[1]}</span><span>{row[2]}</span><span>{row[3]}</span></div>)}
                </div>
                <p className="treatment-note"><ShieldAlert size={16} />同一个技术在不同人群中的推荐强度可能不同。例如 NICE 对 CIMT 设有腕、手指伸展条件，对上肢机器人训练持不推荐常规使用的立场；因此创业方案必须注明目标地区、具体适应人群与证据，而不是只写“指南推荐”。<a href={sources.find((s) => s.id === 'S18')?.url} target="_blank" rel="noreferrer">查看 NICE 原文<ArrowUpRight size={13} /></a></p>
              </div>
              <div className="dose-example"><div><strong>3<small>小时 / 天</small></strong><span>多学科康复总时长</span></div><div><strong>5<small>天 / 周</small></strong><span>按需要提供康复</span></div><p>这是 NICE 2023 对有康复需求者的建议示例，不是给本场患者开具的统一处方。它也揭示了现实矛盾：<strong>有效康复需要剂量，而剂量需要人员、时间、费用与患者耐受。</strong><a href={sources.find((s) => s.id === 'S18')?.url} target="_blank" rel="noreferrer">来源<ArrowUpRight size={13} /></a></p></div>
            </section>

            <section className="workflow-block" id="care-pathway">
              <div className="subsection-heading"><span>01.4 / CARE PATHWAY</span><h3>服务流程</h3><p>现有康复服务实际上怎样运转？下面是用于理解利益相关者的简化流程，不代表所有医院的统一制度。BCI 若要进入服务，必须嵌入其中一环，而不是另起一套无人负责的流程。</p></div>
              <div className="care-pathway-grid">
                {[
                  ['筛查与综合评估', '诊断与稳定性、运动、感觉、认知、语言、情绪、吞咽、家庭环境。', '医生 / 护士 / 各治疗师'],
                  ['共同设定目标', '把“恢复手功能”改写为有意义的短长期目标，如独立拿杯或穿衣。', '患者 / 家属 / 多学科团队'],
                  ['制定处方与剂量', '选择 PT、OT、并发症管理和辅助技术，确定频率、强度与停止条件。', '医生 / 治疗师'],
                  ['实施训练与反馈', '主动任务练习，必要时配合镜像、FES、机器人或其他辅助。', '患者 / 治疗师 / 照护者'],
                  ['记录与阶段复评', '观察功能、活动、耐受和不良事件，使用合适量表与真实任务复评。', '多学科团队'],
                  ['出院与长期支持', '家庭计划、远程或社区康复、辅助器具、环境改造和定期再评估。', '家庭 / 社区 / 服务机构'],
                ].map(([title, text, role], index) => <article key={title}><span>0{index + 1}</span><h4>{title}</h4><p>{text}</p><small>{role}</small></article>)}
              </div>
            </section>

            <section className="pain-points-block" id="pain-points">
              <div className="subsection-heading"><span>01.5 / UNSOLVED PROBLEMS</span><h3>现实缺口</h3><p>现有方案的问题，不只是“技术不够先进”。以下是供小组选择的待验证问题线索，来自对流程与证据的梳理，不代表每一家机构、每一位患者都存在同样程度的问题。</p></div>
              <div className="pain-point-grid">
                {[
                  ['剂量与可及性', '有效训练需要时间和专业人员，但机构排期、地区资源、交通与费用可能限制实际训练量。', '谁的时间最稀缺？节省的是训练时间还是非训练时间？'],
                  ['严重患者的主动参与', '当患者几乎无法产生可见动作时，传统任务练习和某些疗法难以开展，治疗师也难判断其运动意图。', '脑信号能提供什么其他信号无法提供的增量？'],
                  ['反馈与动作不同步', '患者做出的努力、设备识别、机械或电刺激反馈之间可能存在延迟、误触发或不可解释。', '怎样定义一次可信、有效且安全的训练试次？'],
                  ['个体化与跨日变化', '伤灶、残余功能、疲劳、情绪和 EEG 信号都存在差异，同一参数与模型未必每天适用。', '谁负责校准？复评后如何调整？'],
                  ['院内外连续性', '出院后训练可能中断；家庭佩戴、清洁、操作、监督和异常处理都比实验室复杂。', '没有治疗师在场时，哪些功能必须简化或停止？'],
                  ['结局与支付错位', '解码准确率提高不等于日常活动改善；采购者、使用者、受益者与维护者也可能不同。', '谁愿意为哪一个可测量结果付费？'],
                ].map(([title, text, question], index) => <article key={title}><span>缺口 0{index + 1}</span><h4>{title}</h4><p>{text}</p><div><Circle size={13} />{question}</div></article>)}
              </div>
            </section>
          </div>
        </section>

        <section className="problems-section page-width" id="problems">
          <SectionTitle eyebrow="02 / PROBLEM" title="问题选择" intro="先选一个足够小的问题：不是“做一款脑机接口产品”，而是为特定的人，在特定流程中，改善一个可观察的结果。三条线索任选其一，也可以自行改写。" side={<div className="rule-chip"><Users size={17} />6–8 人共同决策</div>} />
          <div className="problem-layout">
            <div className="problem-list">
              {problems.map((problem) => <button key={problem.id} onClick={() => setProblemId(problem.id)} className={problemId === problem.id ? 'problem-tab active' : 'problem-tab'}><span>{problem.number}</span><div><strong>{problem.title}</strong><p>{problem.short}</p></div><ChevronRight size={20} /></button>)}
            </div>
            <article className="problem-detail" key={currentProblem.id}>
              <div className="problem-detail-top"><span>问题线索 {currentProblem.number}</span><span>待验证</span></div>
              <h3>{currentProblem.title}</h3>
              <p className="problem-context">{currentProblem.context}</p>
              <dl><div><dt>相关角色</dt><dd>{currentProblem.users}</dd></div><div><dt>最危险的需求假设</dt><dd>{currentProblem.assumption}</dd></div></dl>
              <div className="problem-questions">{currentProblem.questions.map((question, index) => <p key={question}><span>Q{index + 1}</span>{question}</p>)}</div>
              <div className="recommended"><span>建议从这些卡开始</span><div>{currentProblem.cardIds.map((id) => { const card = cards.find((item) => item.id === id)!; return <button key={id} onClick={() => setActiveCard(card)}>{card.index} {card.title}<ArrowUpRight size={14} /></button> })}</div></div>
            </article>
          </div>
        </section>

        <section className="library-section" id="library">
          <div className="page-width">
            <SectionTitle eyebrow="03 / TECHNOLOGY" title="技术卡片" intro="读参数，也读参数之外。全组共享同一技术池，只选 2–3 张深读，由一两位成员研读原始资料，再用 60 秒向全组解释：它是什么、哪里不足、对创业有什么启发。" side={<div className="selected-counter"><strong>{selectedCards.length}</strong><span>/ 3 张已选</span></div>} />
            <div className="library-tools">
              <div className="category-filter">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}{item !== '全部' && <span>{cards.filter((card) => card.category === item).length}</span>}</button>)}</div>
              <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索技术、设备或参数" aria-label="搜索技术卡" />{query && <button onClick={() => setQuery('')} aria-label="清空搜索"><X size={16} /></button>}</label>
            </div>
            <div className="library-caption"><span>显示 {filteredCards.length} 张技术卡</span><span><span className="live-dot" />参数须与来源和适用条件一起阅读</span></div>
            <div className="tech-grid">
              {filteredCards.map((card) => {
                const Icon = categoryIcons[card.category]
                const isSelected = selectedCards.includes(card.id)
                return <article className={isSelected ? 'tech-card selected' : 'tech-card'} key={card.id} style={{ '--card-accent': card.accent } as React.CSSProperties}>
                  <div className="tech-card-top"><span className="tech-index">{card.index}</span><span className="tech-category"><Icon size={15} />{card.category}</span>{isSelected && <span className="selected-badge"><Check size={13} />已选</span>}</div>
                  <h3>{card.title}</h3><h4>{card.subtitle}</h4><p>{card.summary}</p>
                  <div className="mini-facts">{card.facts.slice(0, 2).map((fact) => <div key={fact.label}><span>{fact.label}</span><strong>{fact.value}</strong></div>)}</div>
                  <div className="tech-status"><span className="live-dot" />{card.status}</div>
                  <div className="tech-card-actions"><button onClick={() => setActiveCard(card)}>展开技术卡<ArrowUpRight size={16} /></button><button className={isSelected ? 'add-button added' : 'add-button'} onClick={() => toggleCard(card.id)} aria-label={isSelected ? `移除 ${card.title}` : `选择 ${card.title}`}>{isSelected ? <Check size={17} /> : <Plus size={17} />}</button></div>
                </article>
              })}
            </div>
            {filteredCards.length === 0 && <div className="empty-state"><Search size={28} /><strong>没有找到匹配的技术卡</strong><button onClick={() => { setQuery(''); setCategory('全部') }}>重置筛选</button></div>}

            <div className="benchmark-bar">
              <button onClick={() => setShowBenchmark(!showBenchmark)} aria-expanded={showBenchmark}><span><Layers3 size={19} /><strong>算法参数对照表</strong><small>9 个模型 · 同一论文表 V · 点击查看</small></span><ChevronDown size={20} className={showBenchmark ? 'rotated' : ''} /></button>
              {showBenchmark && <div className="benchmark-content"><div className="benchmark-warning"><ShieldAlert size={18} /><p>数据来自 BCI Competition IV-2a：9 名受试者、22 个 EEG 通道、250 Hz、四类运动想象。<strong>不是脑卒中患者数据，也不是临床效果排行榜。4.5 秒输入窗长 ≠ 推理延时。</strong></p></div><div className="table-scroll"><table><thead><tr><th>模型</th><th>准确率</th><th>参数量</th><th>计算量</th><th>特征图</th></tr></thead><tbody>{algorithmRows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><a href="https://arxiv.org/html/2006.00622" target="_blank" rel="noreferrer">阅读 EEG-TCNet 原文与表格条件<ExternalLink size={14} /></a></div>}
            </div>
          </div>
        </section>

        <section className="reading-section page-width" id="reading">
          <SectionTitle eyebrow="04 / READING" title="研读讲解" intro="把资料读成组内共识。不要求每个人都读完整篇论文，由领读人承担检索与解释，其他成员负责质询；所有关键判断都要能回到原始来源。" />
          <div className="reading-layout">
            <div className="reading-board">
              <div className="reading-board-head"><span>本组研读清单</span><strong>{selectedCards.length} / 3</strong></div>
              {[0, 1, 2].map((slot) => {
                const card = chosenCards[slot]
                return <div className={card ? 'reading-slot filled' : 'reading-slot'} key={slot}>
                  <span className="slot-number">0{slot + 1}</span>
                  {card ? <><div><small>{card.category} · {card.index}</small><strong>{card.title}</strong><p>领读人：________</p></div><button onClick={() => setActiveCard(card)}>查看<ArrowUpRight size={14} /></button><button className="slot-remove" onClick={() => toggleCard(card.id)} aria-label={`移除 ${card.title}`}><X size={15} /></button></> : <div><strong>{slot === 2 ? '可选第 3 张' : '选择一张技术卡'}</strong><p>从技术库加入</p></div>}
                </div>
              })}
              <button className="button secondary full" onClick={() => goTo('library')}><Plus size={16} />调整研读清单</button>
            </div>
            <div className="sixty-seconds">
              <div className="timer-mark"><Timer size={27} /><span>60<small>秒 / 张</small></span></div>
              <h3>60 秒领读</h3>
              <ol>{[
                ['核心事实', '这项技术具体做什么？用在哪个环节？'],
                ['关键参数', '只选 2 个与方案最相关的数字，并说明测试条件。'],
                ['不足', '在患者、场景或工程上，最明显的短板是什么？'],
                ['创业启发', '它可能替代谁的工作，或创造什么新价值？'],
                ['不能推出', '哪些结论超出了论文或厂商资料的证据？'],
              ].map(([title, text], index) => <li key={title}><span>{index + 1}</span><div><strong>{title}</strong><p>{text}</p></div></li>)}</ol>
            </div>
            <aside className="role-board">
              <div className="article-label">建议角色 / 可按人数兼任</div>
              {['主持人：守住具体问题', '技术领读 ×2：解释证据', '临床质询：追问真实流程', '工程质询：追问系统约束', '商业质询：追问替代与支付', '记录与路演：收束方案'].map((role, index) => <div key={role}><span>0{index + 1}</span>{role}</div>)}
              <p><ShieldAlert size={16} />领读不是“技术说了算”，每个角色都有否决不合理假设的责任。</p>
            </aside>
          </div>
        </section>

        <section className="prompts-section" id="prompts">
          <div className="page-width">
            <SectionTitle eyebrow="05 / QUESTIONS" title="工程质询" intro="在画产品之前，先过这五组问题。它们没有统一的“标准答案”；把不能回答的项留下来，标注需要检索的原始资料、需要实测的指标，或需要访谈的角色。" side={<div className="rule-chip"><CheckCircle2 size={17} />已讨论 {checkedPrompts.length} / 5</div>} />
            <div className="prompts-layout">
              <div className="prompt-accordion">
                {promptGroups.map((group) => {
                  const open = openPrompt === group.id
                  const checked = checkedPrompts.includes(group.id)
                  return <article className={open ? 'prompt-group open' : 'prompt-group'} key={group.id}>
                    <button className="prompt-heading" onClick={() => setOpenPrompt(open ? '' : group.id)} aria-expanded={open}><span>{group.label}</span><div><strong>{group.title}</strong></div><ChevronDown size={20} /></button>
                    {open && <div className="prompt-content"><ul>{group.questions.map((question) => <li key={question}>{question}</li>)}</ul><button className={checked ? 'discussed checked' : 'discussed'} onClick={() => setCheckedPrompts(checked ? checkedPrompts.filter((id) => id !== group.id) : [...checkedPrompts, group.id])}>{checked ? <CheckCircle2 size={17} /> : <Circle size={17} />}{checked ? '本组已讨论，可在路演中回答' : '标记为已讨论'}</button></div>}
                  </article>
                })}
              </div>
              <aside className="engineering-note">
                <div className="note-sketch"><Microchip size={48} strokeWidth={1} /><span className="dimension horizontal">面积 / 体积？</span><span className="dimension vertical">功耗 / 温升？</span><span className="sketch-label">HARDWARE<br />IS A<br />CONSTRAINT</span></div>
                <h3>系统约束</h3>
                <p>没有脱离硬件的算法，也没有脱离场景的参数。面积、通道数、采样率、功耗、延时都不是越大或越小越好。先明确使用者、佩戴位置、单次训练时长和安全边界，再决定合格线。</p>
                <div><span>不知道时，请写：</span><strong>“需要向 ____ 查证 ____，通过 ____ 实测。”</strong></div>
              </aside>
            </div>
          </div>
        </section>

        <section className="canvas-section page-width" id="canvas">
          <SectionTitle eyebrow="06 / VENTURE" title="创业方案" intro="最后，把技术组合成一个可证伪的方案。一张画布只回答一个具体问题；允许保留未知，不允许用“提高疗效”“赋能康复”等口号代替机制、用户与验证。" side={<div className={saved ? 'save-status visible' : 'save-status'}><Check size={14} />已保存在本机</div>} />
          <div className="canvas-toolbar">
            <div><span>当前问题线索</span><strong>{currentProblem.number} · {currentProblem.title}</strong></div>
            <button className="button secondary" onClick={importProblem}><ArrowDown size={16} />带入问题与已选技术</button>
            <button className="button ghost" onClick={printCanvas}><Printer size={16} />打印画布</button>
          </div>
          <div className="venture-canvas">
            <label className="canvas-field field-problem"><span><i>01</i>具体问题<small>谁在什么流程中遇到什么困难？</small></span><textarea value={canvas.problem} onChange={(e) => updateCanvas('problem', e.target.value)} placeholder="例：慢性期手无力患者在治疗室进行意图训练时，难以判断一次动作反馈是否真正跟随自己的运动意图……" /></label>
            <label className="canvas-field field-user"><span><i>02</i>用户与角色<small>使用 / 受益 / 付费 / 维护</small></span><textarea value={canvas.user} onChange={(e) => updateCanvas('user', e.target.value)} placeholder="使用者：……&#10;受益者：……&#10;采购或付费者：……&#10;维护与监督者：……" /></label>
            <label className="canvas-field field-solution"><span><i>03</i>技术组合与闭环<small>感知 → 解码 → 反馈 → 观察 → 调整</small></span><textarea value={canvas.solution} onChange={(e) => updateCanvas('solution', e.target.value)} placeholder="感知：……&#10;解码：……&#10;反馈：……&#10;观察与调整：……&#10;异常时的安全状态：……" /></label>
            <label className="canvas-field field-alternative"><span><i>04</i>现有替代与增量价值<small>为什么不是更简单的方案？</small></span><textarea value={canvas.alternative} onChange={(e) => updateCanvas('alternative', e.target.value)} placeholder="现有做法：……&#10;我们的增量：……&#10;新增成本与风险：……" /></label>
            <label className="canvas-field field-evidence"><span><i>05</i>证据与边界<small>什么已知，什么仍不知道？</small></span><textarea value={canvas.evidence} onChange={(e) => updateCanvas('evidence', e.target.value)} placeholder="支持的原始资料：……&#10;适用人群与测试条件：……&#10;不能由此推出的结论：……" /></label>
            <label className="canvas-field field-risk"><span><i>06</i>最危险假设<small>哪一个错了，方案就不成立？</small></span><textarea value={canvas.risk} onChange={(e) => updateCanvas('risk', e.target.value)} placeholder="我们假设……如果用户访谈 / 实验显示……，则放弃或转向。" /></label>
            <label className="canvas-field field-test"><span><i>07</i>7 天验证行动<small>最小、最快、能推翻假设的一步</small></span><textarea value={canvas.test} onChange={(e) => updateCanvas('test', e.target.value)} placeholder="在 7 天内，我们将访谈 / 测量……&#10;样本或场景：……&#10;通过线与否决线：……" /></label>
          </div>
          <div className="pitch-template">
            <span>一句话路演</span>
            <p>我们为<strong>［具体用户］</strong>，在<strong>［具体场景］</strong>中，用<strong>［技术组合］</strong>解决<strong>［具体问题］</strong>；相比<strong>［现有替代］</strong>，我们带来的可测量增量是<strong>［结果指标］</strong>。当前最危险假设是<strong>［假设］</strong>，我们将用<strong>［7 天行动］</strong>验证。</p>
          </div>
          <div className="canvas-bottom"><p><ShieldAlert size={16} />本画布是讨论工具，不构成临床建议或医疗器械合规结论。</p>{clearConfirm ? <div className="clear-confirm"><span>确定清空全部填写内容？</span><button onClick={clearCanvas}>确定清空</button><button onClick={() => setClearConfirm(false)}>取消</button></div> : <button className="clear-button" onClick={() => setClearConfirm(true)}><RotateCcw size={15} />清空画布</button>}</div>
        </section>

        <section className="sources-section" id="sources">
          <div className="page-width">
            <SectionTitle eyebrow="07 / SOURCES" title="资料来源" intro="每个关键判断，都有出处。论文、复现研究与厂商资料分开标注；网页是阅读入口，不替代原始论文、设备手册、临床规范与真实访谈。" />
            <div className="source-legend"><span><i className="peer" />同行评审</span><span><i className="benchmark" />复现基准</span><span><i className="vendor" />厂商 / 官方资料</span><p>检索时请记录：版本、访问日期、适用条件与原文页码。</p></div>
            <div className="source-list">
              {sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="source-row"><span className="source-id">{source.id}</span><span className={`source-kind ${source.kind === '同行评审' ? 'peer' : source.kind === '复现基准' ? 'benchmark' : 'vendor'}`}>{source.kind}</span><span className="source-title"><strong>{source.title}</strong><small>{source.publisher} · {source.year}</small></span><ExternalLink size={17} /></a>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width"><div className="footer-brand"><BrainCircuit size={28} strokeWidth={1.3} /><strong>Labside</strong></div><p>不是寻找最炫的技术，而是提出一个更值得验证的问题。</p><button onClick={() => goTo('top')}>回到顶部<ArrowUpRight size={16} /></button></div>
      </footer>

      {activeCard && <TechModal card={activeCard} onClose={() => setActiveCard(null)} selected={selectedCards.includes(activeCard.id)} onToggle={() => toggleCard(activeCard.id)} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  )
}
