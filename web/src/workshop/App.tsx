import Sprint from '../camp/Sprint'
import { useLocation } from 'react-router-dom'
import { useProgress, emptyCanvas, type CanvasData } from '../camp/progress'
import Records from '../camp/Records'
import Guide from '../camp/Guide'
import guideStyles from '../camp/guide.css?inline'
import base from './index.css?inline'
import styles from './App.css?inline'
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowUpRight, BookOpen, BrainCircuit,
  Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink,
  FlaskConical, Layers3, Menu, Microchip, Plus, Printer,
  Radio, RotateCcw, Search, ShieldAlert, Timer, Wifi, X, Zap,
} from 'lucide-react'
import { algorithmRows, cards, promptGroups, sources, type Category, type TechCard } from './material'
import { backgrounds, getBackgroundProblems, problems } from './backgrounds'
import BackgroundExplorer from './BackgroundExplorer'

const categories: Category[] = ['全部', '解码算法', '非植入采集', '植入边界', '反馈执行', '无线与边缘']

const categoryIcons = {
  '解码算法': BrainCircuit,
  '非植入采集': Radio,
  '植入边界': Microchip,
  '反馈执行': Zap,
  '无线与边缘': Wifi,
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
          <div className="plain-detail-grid">
            {([
              ['是什么', card.plain.what],
              ['优势', card.plain.advantage],
              ['劣势 / 问题', card.plain.drawback],
              ['能解决什么', card.plain.solves],
            ]).map(([label, text]) => <section key={label}><span>{label}</span><p>{text}</p></section>)}
          </div>
          <div className="facts-note"><strong>这些数字怎么理解？</strong><p>{card.plain.factsNote}</p></div>
          <details className="advanced-details">
            <summary><span><Layers3 size={17} />进阶内容：参数、证据边界与检索问题</span><ChevronDown size={18} /></summary>
            <div className="advanced-content">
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
            </div>
          </details>
          <div className="modal-section source-block">
            <h4><BookOpen size={17} />原始来源</h4>
            {cardSources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>{source.id} · {source.kind}</span><strong>{source.title}</strong><ExternalLink size={15} /></a>)}
          </div>
        </div>
        <footer className="modal-footer">
          <span>{selected ? '已加入小组研读清单' : '建议深读 2 张，最多选 3 张'}</span>
          <button className={selected ? 'button secondary' : 'button primary'} onClick={onToggle}>{selected ? <Check size={17} /> : <Plus size={17} />}{selected ? '已加入方案' : '加入研读清单'}</button>
        </footer>
      </section>
    </div>
  )
}

export default function Workshop({ username }: { username: string }) {
  const location = useLocation()
  const progress = useProgress(username, '/bci')
  const { selectedCards, setSelectedCards, problemId, setProblemId, checkedPrompts, setCheckedPrompts,
    canvas, setCanvas, leaders, setLeaders } = progress
  useEffect(() => {
    if (location.state?.showRecords) document.getElementById('canvas')?.scrollIntoView({behavior:'instant'})
    else window.scrollTo({top:0,behavior:'instant'})
  }, [location])
  const registration = useRef<HTMLDialogElement>(null)
  const [category, setCategory] = useState<Category>('全部')
  const [query, setQuery] = useState('')
  const [activeCard, setActiveCard] = useState<TechCard | null>(null)
  const [recommendedOnly, setRecommendedOnly] = useState(false)
  const [openPrompt, setOpenPrompt] = useState('hardware')
  const [saved, setSaved] = useState(false)
  const [clearConfirm, setClearConfirm] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showBenchmark, setShowBenchmark] = useState(false)

  const selectedBackgroundId = problems.find(item => item.id === problemId)?.backgroundId
  const currentBackground = backgrounds.find((background) => background.id === selectedBackgroundId) ?? null
  const currentProblems = currentBackground ? getBackgroundProblems(currentBackground.id) : []
  const currentProblem = currentProblems.find((problem) => problem.id === problemId) ?? null
  const recommendedCardIds = currentProblem?.cardIds ?? []
  const chosenCards = cards.filter((card) => selectedCards.includes(card.id))
  const filteredCards = cards.filter((card) => {
    const inCategory = category === '全部' || card.category === category
    const inRecommendation = !recommendedOnly || recommendedCardIds.includes(card.id)
    const haystack = `${card.title}${card.subtitle}${card.summary}${card.category}${Object.values(card.plain).join('')}`.toLowerCase()
    return inCategory && inRecommendation && haystack.includes(query.toLowerCase())
  })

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

  const showSaved = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 900)
  }
  const updateCanvas = (key: keyof CanvasData, value: string) => {
    setCanvas({ ...canvas, [key]: value })
    showSaved()
  }
  const importProblem = () => {
    if (!currentBackground || !currentProblem) {
      setToast('请先在背景卡中选择背景和问题')
      return
    }
    if ((canvas.problem || canvas.user || canvas.risk || (chosenCards.length && canvas.solution)) && !window.confirm('将覆盖问题、用户、风险和已选技术对应的方案内容，继续吗？')) return
    const technologies = chosenCards.map((card) => `${card.title}（${card.subtitle}）`).join(' + ')
    setCanvas({
      ...canvas,
      problem: `背景：${currentBackground.title}\n问题：${currentProblem.title}\n${currentProblem.short}`,
      user: currentProblem.users,
      solution: technologies ? `技术组合：${technologies}\n闭环：` : canvas.solution,
      risk: `待访谈验证：${currentProblem.assumption}`,
    })
    showSaved()
    setToast('已带入背景、问题、用户和技术组合')
  }
  const clearCanvas = () => {
    setCanvas(emptyCanvas)
    showSaved()
    setClearConfirm(false)
    setToast('画布已清空')
  }
  const printCanvas = () => {
    document.body.classList.add('print-canvas')
    window.print()
    window.setTimeout(() => document.body.classList.remove('print-canvas'), 300)
  }
  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' })
    setMobileMenu(false)
  }
  const selectBackground = (id: string, navigate = false) => {
    const nextBackground = backgrounds.find((background) => background.id === id) ?? backgrounds[0]!
    const nextProblem = (currentBackground?.id === id && currentProblem) || getBackgroundProblems(nextBackground.id)[0]!

    setCategory('全部')
    setQuery('')
    setProblemId(nextProblem.id)
    setToast(`已选择“${nextBackground.title}”，可在详情中更换问题`)
    if (navigate) window.setTimeout(() => goTo('library'), 50)
  }
  const selectProblem = (backgroundId: string, nextProblemId: string) => {
    const nextBackground = backgrounds.find((background) => background.id === backgroundId) ?? backgrounds[0]!
    const nextProblem = problems.find((problem) => problem.id === nextProblemId && problem.backgroundId === nextBackground.id) ?? getBackgroundProblems(nextBackground.id)[0]!

    setCategory('全部')
    setQuery('')
    setProblemId(nextProblem.id)
    setRecommendedOnly(true)
    setToast(`已选择问题“${nextProblem.title}”，接下来组合技术`)
    window.setTimeout(() => goTo('library'), 50)
  }

  const navGroups = [
    {
      number: '01', label: '背景卡', action: () => goTo('background'),
      children: backgrounds.map((background) => ({
        label: background.shortTitle,
        action: () => { selectBackground(background.id); goTo('background') },
      })),
    },
    {
      number: '02', label: '技术卡片', action: () => goTo('library'),
      children: categories.filter((item): item is Exclude<Category, '全部'> => item !== '全部').map((item) => ({
        label: item,
        action: () => { setCategory(item); goTo('library') },
      })),
    },
    {
      number: '03', label: '研读讲解', action: () => goTo('reading'),
      children: [
        { label: '研读清单', action: () => goTo('reading-list') },
        { label: '60 秒领读', action: () => goTo('sixty-seconds') },
        { label: '角色分工', action: () => goTo('roles') },
      ],
    },
    {
      number: '04', label: '工程质询', action: () => goTo('prompts'),
      children: promptGroups.map((group) => ({
        label: group.label.split(' / ')[1],
        action: () => { setOpenPrompt(group.id); goTo(`prompt-${group.id}`) },
      })),
    },
    {
      number: '05', label: '创业方案', action: () => goTo('canvas'),
      children: [
        { label: '创业画布', action: () => goTo('venture-canvas') },
        { label: '一句话路演', action: () => goTo('pitch') },
      ],
    },
    {
      number: '06', label: '资料来源', action: () => goTo('sources'),
      children: [
        { label: '检索规则', action: () => goTo('source-rules') },
        { label: '来源清单', action: () => goTo('source-list') },
      ],
    },
  ]

  return (
    <div className="app-shell">
      <title>脑机接口 · LabSide 创业营</title><style>{base+styles+guideStyles}</style>
      <header className="site-header"><Link className="back-card" to="/activity">← 创业营</Link>
        <button className="brand" onClick={() => goTo('top')} aria-label="返回顶部">
          <span className="brand-mark"><BrainCircuit size={23} strokeWidth={1.6} /></span>
          <span>LAB<span>/</span>SIDE<small>科技成果转化实验室</small></span>
        </button>
        <div className="header-meta"><span className="live-dot" />脑机接口 · 30 分钟研讨</div>
        <nav id="page-navigation" className={mobileMenu ? 'main-nav is-open' : 'main-nav'} aria-label="页面导航">
          {navGroups.map((group) => (
            <section className="nav-group" key={group.number}>
              <button className="nav-parent" onClick={group.action}><span>{group.number}</span><strong>{group.label}</strong></button>
              <div className="nav-children">
                {group.children.map((child) => <button key={child.label} onClick={child.action}>{child.label}<ChevronRight size={12} /></button>)}
              </div>
            </section>
          ))}
        </nav>
        <p className="sidebar-note">不用 AI 生成答案<br />沿原始来源继续检索</p>
        <button className="mobile-menu icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu ? '关闭导航' : '打开导航'} aria-expanded={mobileMenu} aria-controls="page-navigation">{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
      </header>
      {mobileMenu && <button className="nav-scrim" onClick={() => setMobileMenu(false)} aria-label="关闭导航" />}

      <main>
        <section className="hero page-width" id="top">
          <div className="hero-kicker"><span>FIELD KIT — 001</span><span>脑机接口 · 六类真实场景</span><span>背景与问题 → 技术 → 研读 → 质询 → 方案</span></div>
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-overline">MINI VENTURE FORUM</div>
              <h1>从脑信号，<br />到一个<span>值得验证</span><br />的创业问题。</h1>
              <p>一份为小组讨论设计的脑机接口材料包。先从六类真实场景中自主选择一个背景，理解现状、替代方案与证据边界，再组合出一条可以被验证、也可以被推翻的科技成果转化路径。</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => goTo('background')}>选择小组背景<ArrowDown size={17} /></button>
                <button className="text-button" onClick={() => goTo('library')}>直接查看技术卡<ArrowUpRight size={17} /></button>
              </div>
            </div>
            <LoopDiagram />
          </div>
          <dialog className="registration" ref={registration} aria-labelledby="registration-title">
            <h2 id="registration-title">报名待开放</h2>
            <p>活动时间、地点和报名链接将在确认后公布。现在可以先浏览技术卡，选一个想带到现场讨论的问题。</p>
            <form method="dialog"><button className="button primary">知道了</button></form>
          </dialog>
          <div className="event-intro">
            <h2>活动介绍</h2>
            <p>先选一个康复场景中的具体困难，再挑选技术卡，轮流用 60 秒讲解证据与局限。最后在创业画布上写下方案，以及能推翻它的一次小实验。</p>
            <button className="text-button" onClick={() => goTo('background')}>进入共享背景<ArrowDown size={17} /></button>
          </div>
          <div className="hero-stats">
            <div><strong>06</strong><span>张背景卡<small>由小组自主选择</small></span></div>
            <div><strong>{cards.length}</strong><span>张技术证据卡<small>事实与边界并列</small></span></div>
            <div><strong>02</strong><span>张小组深读<small>由成员领读讲解</small></span></div>
            <div><strong>01</strong><span>个创业方案<small>明确最危险假设</small></span></div>
          </div>
        </section>

        <Sprint path="/bci" problems={problems} cards={cards} selected={selectedCards} start={(problem,ids)=>{
          setSelectedCards(ids)
          setProblemId(problem.id)
          setQuery('')
          setCategory('全部')
          setRecommendedOnly(true)
          requestAnimationFrame(()=>goTo('library'))
        }}/>
        <Guide path="/bci"/>
        <section className="brief-section" id="background">
          <div className="page-width">
            <SectionTitle eyebrow="01 / BACKGROUND" title="背景卡" intro="每组从六个真实场景中任选一个。打开卡片，先看清谁在什么流程中遇到困难、现有办法解决了什么、还有哪些缺口，再决定技术是否值得加入。" side={<div className="edition-stamp">小组自主选择<br /><strong>06 个方向</strong><span>ONE TEAM / ONE CONTEXT</span></div>} />
            <BackgroundExplorer catalogue={{backgrounds,problems,sources}} selectedId={currentBackground?.id ?? null} selectedProblemId={currentProblem?.id ?? null} onSelect={selectBackground} onSelectProblem={selectProblem} />
          </div>
        </section>

        <section className="library-section" id="library">
          <div className="page-width">
            <SectionTitle eyebrow="02 / TECHNOLOGY" title="技术卡片" intro="找出标记为“已选”的两张卡。每位领读人用 60 秒解释这项技术解决什么问题、证据来自哪里，以及它做不到什么。" side={<div className="selected-counter"><strong>{selectedCards.length}</strong><span>/ 3 张已选</span></div>} />
            <div className="library-context-row"><span>当前背景：<strong>{currentBackground?.title ?? '尚未选择'}</strong> · 可复用技术池</span><button className={recommendedOnly ? 'active' : ''} onClick={() => setRecommendedOnly(!recommendedOnly)} aria-pressed={recommendedOnly} disabled={!currentBackground}>{recommendedOnly ? <Check size={15} /> : <Circle size={15} />}{recommendedOnly ? '正在只看本背景推荐' : '只看本背景推荐'}</button></div>
            <div className="library-tools">
              <div className="category-filter">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}{item !== '全部' && <span>{cards.filter((card) => card.category === item).length}</span>}</button>)}</div>
              <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索技术、设备或参数" aria-label="搜索技术卡" />{query && <button onClick={() => setQuery('')} aria-label="清空搜索"><X size={16} /></button>}</label>
            </div>
            <div className="library-caption"><span>显示 {filteredCards.length} 张技术卡{recommendedOnly && currentBackground && ` · 来自 ${currentBackground.shortTitle} 的问题提示`}</span><span><span className="live-dot" />推荐不等于临床适用；参数须与来源一起阅读</span></div>
            <div className="tech-grid">
              {filteredCards.map((card) => {
                const Icon = categoryIcons[card.category]
                const isSelected = selectedCards.includes(card.id)
                return <article className={isSelected ? 'tech-card selected' : 'tech-card'} key={card.id} style={{ '--card-accent': card.accent } as React.CSSProperties}>
                  <div className="tech-card-top"><span className="tech-index">{card.index}</span><span className="tech-category"><Icon size={15} />{card.category}</span>{isSelected && <span className="selected-badge"><Check size={13} />已选</span>}</div>
                  <h3>{card.title}</h3><h4>{card.subtitle}</h4>
                  <div className="plain-card-content">
                    {([
                      ['是什么', card.plain.what],
                      ['优势', card.plain.advantage],
                      ['劣势 / 问题', card.plain.drawback],
                      ['能解决什么', card.plain.solves],
                    ]).map(([label, text]) => <section key={label}><span>{label}</span><p>{text}</p></section>)}
                  </div>
                  <div className="tech-status"><span className="live-dot" />{card.status}</div>
                  <div className="tech-card-actions"><button onClick={() => setActiveCard(card)}>展开技术卡<ArrowUpRight size={16} /></button><button className={isSelected ? 'add-button added' : 'add-button'} onClick={() => toggleCard(card.id)} aria-label={isSelected ? `移除 ${card.title}` : `选择 ${card.title}`}>{isSelected ? <Check size={17} /> : <Plus size={17} />}</button></div>
                </article>
              })}
            </div>
            {filteredCards.length === 0 && <div className="empty-state"><Search size={28} /><strong>没有找到匹配的技术卡</strong><button onClick={() => { setQuery(''); setCategory('全部'); setRecommendedOnly(false) }}>重置筛选</button></div>}

            <div className="benchmark-bar">
              <button onClick={() => setShowBenchmark(!showBenchmark)} aria-expanded={showBenchmark}><span><Layers3 size={19} /><strong>算法参数对照表</strong><small>9 个模型 · 同一论文表 V · 点击查看</small></span><ChevronDown size={20} className={showBenchmark ? 'rotated' : ''} /></button>
              {showBenchmark && <div className="benchmark-content"><div className="benchmark-warning"><ShieldAlert size={18} /><p>数据来自 BCI Competition IV-2a：9 名受试者、22 个 EEG 通道、250 Hz、四类运动想象。<strong>不是脑卒中患者数据，也不是临床效果排行榜。4.5 秒输入窗长 ≠ 推理延时。</strong></p></div><div className="table-scroll"><table><thead><tr><th>模型</th><th>准确率</th><th>参数量</th><th>计算量</th><th>特征图</th></tr></thead><tbody>{algorithmRows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><a href="https://arxiv.org/html/2006.00622" target="_blank" rel="noreferrer">阅读 EEG-TCNet 原文与表格条件<ExternalLink size={14} /></a></div>}
            </div>
          </div>
        </section>

        <section className="reading-section page-width" id="reading">
          <SectionTitle eyebrow="03 / READING" title="研读讲解" intro="领读人各选一张卡，找到原文里的表格、图或条款。先讲证据，再说一个它回答不了的问题。请同伴用自己的话复述，记下出处。" />
          <div className="reading-layout">
            <div className="reading-board" id="reading-list">
              <div className="reading-board-head"><span>本组研读清单</span><strong>{selectedCards.length} / 3</strong></div>
              {[0, 1, 2].map((slot) => {
                const card = chosenCards[slot]
                return <div className={card ? 'reading-slot filled' : 'reading-slot'} key={slot}>
                  <span className="slot-number">0{slot + 1}</span>
                  {card ? <><div><small>{card.category} · {card.index}</small><strong>{card.title}</strong><input aria-label={card.title+'领读人'} placeholder="填写领读人" value={leaders[card.id] ?? ''} onChange={event => setLeaders({...leaders,[card.id]:event.target.value})}/></div><button onClick={() => setActiveCard(card)}>查看<ArrowUpRight size={14} /></button><button className="slot-remove" onClick={() => toggleCard(card.id)} aria-label={`移除 ${card.title}`}><X size={15} /></button></> : <div><strong>{slot === 2 ? '可选第 3 张' : '选择一张技术卡'}</strong><p>从技术库加入</p></div>}
                </div>
              })}
              <button className="button secondary full" onClick={() => goTo('library')}><Plus size={16} />调整研读清单</button>
            </div>
            <div className="sixty-seconds" id="sixty-seconds">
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
            <aside className="role-board" id="roles">
              <div className="article-label">建议角色 / 可按人数兼任</div>
              {['A 主持兼计时，明确用户与问题', 'B 领读第一张卡，解释原文证据', 'C 领读第二张卡，追问适用条件', 'D 记录方案，代表小组路演'].map((role, index) => <div key={role}><span>0{index + 1}</span>{role}</div>)}
              <p><ShieldAlert size={16} />领读不是“技术说了算”，每个角色都有否决不合理假设的责任。</p>
            </aside>
          </div>
        </section>

        <section className="prompts-section" id="prompts">
          <div className="page-width">
            <SectionTitle eyebrow="04 / QUESTIONS" title="工程质询" intro="30 分钟场次只选一组最可能推翻方案的问题。讨论后再勾选，把缺少的证据、要测的指标或需要访谈的人写入画布。" side={<div className="rule-chip"><CheckCircle2 size={17} />已讨论 {checkedPrompts.length} / 5</div>} />
            <div className="prompts-layout">
              <div className="prompt-accordion">
                {promptGroups.map((group) => {
                  const open = openPrompt === group.id
                  const checked = checkedPrompts.includes(group.id)
                  return <article className={open ? 'prompt-group open' : 'prompt-group'} key={group.id} id={`prompt-${group.id}`}>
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
          <SectionTitle eyebrow="05 / VENTURE" title="创业方案" intro="最后，把技术组合成一个可证伪的方案。一张画布只回答一个具体问题；允许保留未知，不允许用“提高疗效”“赋能康复”等口号代替机制、用户与验证。" side={<div className={saved && !progress.saveError ? 'save-status visible' : 'save-status'}><Check size={14} />已保存在本机</div>} />
          <Records progress={progress}/>
          <div className="canvas-toolbar">
            <div><span>{currentBackground?.title ?? '尚未选择背景'} / 当前问题</span><strong>{currentProblem ? `${currentProblem.number} · ${currentProblem.title}` : '请在背景卡详情中选择'}</strong></div>
            <button className="button secondary" onClick={importProblem} disabled={!currentBackground || !currentProblem}><ArrowDown size={16} />带入问题与已选技术</button>
            <button className="button ghost" onClick={printCanvas}><Printer size={16} />打印画布</button>
          </div>
          <div className="venture-canvas" id="venture-canvas">
            <label className="canvas-field field-problem"><span><i>01</i>具体问题<small>谁在什么流程中遇到什么困难？</small></span><span className="print-answer">{canvas.problem}</span><textarea value={canvas.problem} onChange={(e) => updateCanvas('problem', e.target.value)} placeholder="例：慢性期手无力患者在治疗室进行意图训练时，难以判断一次动作反馈是否真正跟随自己的运动意图……" /></label>
            <label className="canvas-field field-user"><span><i>02</i>用户与角色<small>使用 / 受益 / 付费 / 维护</small></span><span className="print-answer">{canvas.user}</span><textarea value={canvas.user} onChange={(e) => updateCanvas('user', e.target.value)} placeholder="使用者：……&#10;受益者：……&#10;采购或付费者：……&#10;维护与监督者：……" /></label>
            <label className="canvas-field field-solution"><span><i>03</i>技术组合与闭环<small>感知 → 解码 → 反馈 → 观察 → 调整</small></span><span className="print-answer">{canvas.solution}</span><textarea value={canvas.solution} onChange={(e) => updateCanvas('solution', e.target.value)} placeholder="感知：……&#10;解码：……&#10;反馈：……&#10;观察与调整：……&#10;异常时的安全状态：……" /></label>
            <label className="canvas-field field-alternative"><span><i>04</i>现有替代与增量价值<small>为什么不是更简单的方案？</small></span><span className="print-answer">{canvas.alternative}</span><textarea value={canvas.alternative} onChange={(e) => updateCanvas('alternative', e.target.value)} placeholder="现有做法：……&#10;我们的增量：……&#10;新增成本与风险：……" /></label>
            <label className="canvas-field field-evidence"><span><i>05</i>证据与边界<small>什么已知，什么仍不知道？</small></span><span className="print-answer">{canvas.evidence}</span><textarea value={canvas.evidence} onChange={(e) => updateCanvas('evidence', e.target.value)} placeholder="支持的原始资料：……&#10;适用人群与测试条件：……&#10;不能由此推出的结论：……" /></label>
            <label className="canvas-field field-risk"><span><i>06</i>最危险假设<small>哪一个错了，方案就不成立？</small></span><span className="print-answer">{canvas.risk}</span><textarea value={canvas.risk} onChange={(e) => updateCanvas('risk', e.target.value)} placeholder="我们假设……如果用户访谈 / 实验显示……，则放弃或转向。" /></label>
            <label className="canvas-field field-test"><span><i>07</i>7 天验证行动<small>最小、最快、能推翻假设的一步</small></span><span className="print-answer">{canvas.test}</span><textarea value={canvas.test} onChange={(e) => updateCanvas('test', e.target.value)} placeholder="在 7 天内，我们将访谈 / 测量……&#10;样本或场景：……&#10;通过线与否决线：……" /></label>
          </div>
          <div className="pitch-template" id="pitch">
            <span>一句话路演</span>
            <p>我们为<strong>［具体用户］</strong>，在<strong>［具体场景］</strong>中，用<strong>［技术组合］</strong>解决<strong>［具体问题］</strong>；相比<strong>［现有替代］</strong>，我们带来的可测量增量是<strong>［结果指标］</strong>。当前最危险假设是<strong>［假设］</strong>，我们将用<strong>［7 天行动］</strong>验证。</p>
          </div>
          <div className="canvas-bottom"><p><ShieldAlert size={16} />本画布是讨论工具，不构成临床建议或医疗器械合规结论。</p>{clearConfirm ? <div className="clear-confirm"><span>确定清空全部填写内容？</span><button onClick={clearCanvas}>确定清空</button><button onClick={() => setClearConfirm(false)}>取消</button></div> : <button className="clear-button" onClick={() => setClearConfirm(true)}><RotateCcw size={15} />清空画布</button>}</div>
        </section>

        <section className="sources-section" id="sources">
          <div className="page-width">
            <SectionTitle eyebrow="06 / SOURCES" title="资料来源" intro="每个关键判断，都有出处。论文、复现研究与厂商资料分开标注；网页是阅读入口，不替代原始论文、设备手册、临床规范与真实访谈。" />
            <div className="source-legend" id="source-rules"><span><i className="peer" />同行评审</span><span><i className="benchmark" />复现基准</span><span><i className="official" />政府 / 指南 / 专业组织</span><span><i className="vendor" />厂商资料</span><p>检索时请记录：版本、访问日期、适用条件与原文页码。</p></div>
            <div className="source-list" id="source-list">
              {sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="source-row"><span className="source-id">{source.id}</span><span className={`source-kind ${source.kind === '同行评审' ? 'peer' : source.kind === '复现基准' ? 'benchmark' : source.kind === '官方文档' ? 'official' : 'vendor'}`}>{source.kind}</span><span className="source-title"><strong>{source.title}</strong><small>{source.publisher} · {source.year}</small></span><ExternalLink size={17} /></a>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width"><div className="footer-brand"><BrainCircuit size={28} strokeWidth={1.3} /><strong>LAB/SIDE</strong></div><p>不是寻找最炫的技术，而是提出一个更值得验证的问题。</p><button onClick={() => goTo('top')}>回到顶部<ArrowUpRight size={16} /></button></div>
      </footer>

      {activeCard && <TechModal card={activeCard} onClose={() => setActiveCard(null)} selected={selectedCards.includes(activeCard.id)} onToggle={() => toggleCard(activeCard.id)} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  )
}
