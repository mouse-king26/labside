import SortingLab from './SortingLab'
import Sprint from '../camp/Sprint'
import { useLocation } from 'react-router-dom'
import { useProgress, emptyCanvas, type CanvasData } from '../camp/progress'
import Records from '../camp/Records'
import Guide from '../camp/Guide'
import theme from './camp.css?inline'
import guideStyles from '../camp/guide.css?inline'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown, ArrowUpRight, BookOpen,
  Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink,
  FlaskConical, Layers3, Menu, Microchip, Plus, Printer,
  RotateCcw, Search, ShieldAlert, Timer, Users, X,
} from 'lucide-react'
import BackgroundExplorer from '../workshop/BackgroundExplorer'
import { buildCatalogue } from './catalogue'
import explorer from './explorer.css?inline'
import type { Material, Scene } from './data/types'
import type { Topic } from './topics'
import base from './index.css?inline'
import styles from './workshop.css?inline'
import { Link } from 'react-router-dom'

type TechCard = Material['cards'][number] & { index: string }

function Benchmark({ material }: { material: Material }) {
  const { benchmark, sources } = material
  return <div className="benchmark-content">
    <div className="benchmark-warning"><ShieldAlert size={18} /><p>{benchmark.note}</p></div>
    <div className="table-scroll">
      <table>
        <thead><tr>{benchmark.headers.map(header => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>{benchmark.rows.map(row => <tr key={row[0]}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
    {sources.filter(source => benchmark.sourceIds.includes(source.id)).map(source =>
      <a key={source.id} href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={14}/></a>)}
  </div>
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

function LoopDiagram({ topic }: { topic: Topic }) {
  const positions: [number, number][] = [[90,92], [295,45], [430,174], [312,306], [104,260]]
  const nodes = topic.steps.map((label, i) => ({
    label, n: '0' + (i + 1), x: positions[i]![0], y: positions[i]![1]
  }))
  return (
    <div className="loop-wrap" aria-label={topic.steps.join(" → ")}>
      <svg className="loop-lines" viewBox="0 0 520 360" fill="none" aria-hidden="true">
        <path d="M116 75C176 25 244 14 291 33M326 50C384 76 417 117 430 151M431 203C415 253 369 289 334 302M278 311C214 313 151 294 125 275M82 234C55 180 59 132 79 108" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" />
        <path d="M287 28l9 5-8 7M435 144l-4 11-7-9M341 294l-10 9-2-12M131 266l-9 12 12 2M69 114l11-11 4 12" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="258" cy="174" r="82" stroke="currentColor" strokeOpacity=".12" />
        <circle cx="258" cy="174" r="56" stroke="currentColor" strokeOpacity=".12" />
      </svg>
      <div className="loop-core"><topic.icon size={34} strokeWidth={1.3} /><strong>闭环</strong><span>CLOSED LOOP</span></div>
      {nodes.map((node) => (
        <div className="loop-node" key={node.n} style={{ left: `${(node.x / 520) * 100}%`, top: `${(node.y / 360) * 100}%` }}>
          <span>{node.n}</span><strong>{node.label}</strong>
        </div>
      ))}
      <div className="loop-caption"><span className="live-dot" />技术只是链条中的一环</div>
    </div>
  )
}

function TechModal({ material, card, onClose, selected, onToggle }: { material: Material; card: TechCard; onClose: () => void; selected: boolean; onToggle: () => void }) {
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

  const cardSources = material.sources.filter((source) => card.sourceIds.includes(source.id))
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="tech-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-topline" style={{ background: "var(--teal)" }} />
        <header className="modal-header">
          <div><span className="tech-index">{card.index} / {card.category}</span><h3 id="modal-title">{card.title}</h3><p>{card.subtitle}</p></div>
          <button className="icon-button" onClick={onClose} aria-label="关闭技术卡"><X size={21} /></button>
        </header>
        <div className="modal-scroll">
          <p className="modal-lead">{card.summary}</p>
          <div className="modal-section"><h4>读数字前，先问一句</h4><p>{card.prompts[0]}</p>
          <p>在下方原文找到测试对象、对照方案和测量单位。说不清条件的数字，先在画布标注“待实测”。</p></div>
          <div className="plain-detail-grid">
            {([
              ['是什么', card.plain.what],
              ['优势', card.plain.advantage],
              ['劣势 / 问题', card.plain.drawback],
              ['能解决什么', card.plain.solves],
            ]).map(([label, text]) => <section key={label}><span>{label}</span><p>{text}</p></section>)}
          </div>
          <div className="facts-note"><strong>这些数字怎么理解？</strong><p>{card.plain.factsNote}</p></div>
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
          <details className="modal-section">
            <summary>{material.benchmark.title}</summary>
            <Benchmark material={material}/>
          </details>
          <div className="modal-section source-block">
            <h4><BookOpen size={17} />原始来源</h4>
            {cardSources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>{source.id} · {source.kind}</span><strong>{source.title}</strong><ExternalLink size={15} /></a>)}
          </div>
        </div>
        <footer className="modal-footer">
          <span>{selected ? '已加入小组研读清单' : '建议深读 2 张，最多选 3 张'}</span>
          <button className={selected ? 'button secondary' : 'button primary'} onClick={onToggle}>{selected ? <Check size={17} /> : <Plus size={17} />}{selected ? '移出研读清单' : '加入研读清单'}</button>
        </footer>
      </section>
    </div>
  )
}

export default function Workshop({ topic, material, scenes, username }: { scenes: Scene[]; topic: Topic; material: Material; username: string }) {
  const { sources, background, benchmark } = material
  const cards = useMemo(() => material.cards.map((card,i) => ({
    ...card, index: String(i+1).padStart(2, '0')
  })), [material])
  const categories = ['全部', ...new Set(cards.map(card => card.category))]
  const catalogue = useMemo(() => buildCatalogue(scenes,topic), [scenes,topic])
  const promptGroups = material.promptGroups.map(group => ({...group,id:group.label}))
  const location = useLocation()
  const progress = useProgress(username, topic.path)
  const { selectedCards, setSelectedCards, problemId, setProblemId, checkedPrompts, setCheckedPrompts,
    canvas, setCanvas, leaders, setLeaders } = progress
  useEffect(() => {
    if (location.state?.showRecords) document.getElementById('canvas')?.scrollIntoView({behavior:'instant'})
    else window.scrollTo({top:0,behavior:'instant'})
  }, [location])
  const [category, setCategory] = useState('全部')
  const [query, setQuery] = useState('')
  const [activeCard, setActiveCard] = useState<TechCard | null>(null)
  const [openPrompt, setOpenPrompt] = useState(promptGroups[0]?.id ?? '')
  const [clearConfirm, setClearConfirm] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showBenchmark, setShowBenchmark] = useState(false)

  const [recommendedOnly, setRecommendedOnly] = useState(false)
  const currentProblem = catalogue.problems.find(p => p.id === problemId) ?? catalogue.problems[0]!
  const currentScene = catalogue.backgrounds.find(b => b.id === currentProblem.backgroundId)!
  const problems = catalogue.problems.filter(p => p.backgroundId === currentScene.id)
  const choose = (id:string, target:string) => {
    setProblemId(id)
    setQuery('')
    setCategory('全部')
    setRecommendedOnly(true)
    if (target) requestAnimationFrame(()=>goTo(target))
  }
  const chosenCards = cards.filter((card) => selectedCards.includes(card.id))
  const filteredCards = useMemo(() => cards.filter((card) => {
    const inCategory = category === '全部' || card.category === category
    const haystack = [card.title,card.subtitle,card.summary,card.category,...Object.values(card.plain),
      ...card.facts.flatMap(fact => [fact.label,fact.value])].join(' ').toLowerCase()
    return (!recommendedOnly || currentProblem.cardIds.includes(card.id)) && inCategory && haystack.includes(query.trim().toLowerCase())
  }), [cards,category,query,recommendedOnly,currentProblem.cardIds])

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
    if ((canvas.problem || canvas.user || canvas.risk || (chosenCards.length && canvas.solution))
      && !window.confirm('带入将替换问题、角色、风险及已选技术对应的方案内容。继续吗？')) return
    const technologies = chosenCards.map((card) => `${card.title}（${card.subtitle}）`).join(' + ')
    setCanvas({
      ...canvas,
      problem: `${currentScene.title} · ${currentProblem.title}\n${currentProblem.short}`,
      user: currentProblem.users,
      solution: technologies ? `技术组合：${technologies}\n闭环：${topic.steps.join(" → ")}` : canvas.solution,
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
    <div className="app-shell workshop" style={{ '--teal': topic.color } as React.CSSProperties}>
      <style>{base + styles + theme + guideStyles + explorer}</style>
      <title>{topic.name} · LabSide 创业营</title>
      <header className="site-header">
        <Link className="brand" to="/activity" aria-label="返回 LabSide 创业营">
          <span className="brand-mark"><topic.icon size={23} /></span>
          <span>LabSide<small>创业营 · {topic.name}</small></span>
        </Link>
        <nav className={mobileMenu ? 'main-nav is-open' : 'main-nav'} aria-label="页面导航">
          {[['background', '背景'], ['problems', '选题'], ['library', '技术'], ['reading', '研读'], ['prompts', '质询'], ['canvas', '方案'], ['sources', '来源']].map(([id, label], index) => (
            <button key={id} onClick={() => goTo(id ?? '')}><span>0{index + 1}</span>{label}</button>
          ))}
        </nav>
        <div className="header-meta"><span className="live-dot" />30 分钟研讨</div>
        <button className="mobile-menu icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="打开导航">{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
      </header>

      {progress.saveError && <p role="alert">本机草稿无法自动保存，请在方案区存入个人账号。</p>}
      <main inert={progress.busy}>
        <section className="hero page-width" id="top">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-overline">{topic.english.toUpperCase()}</div>
              <h1>{topic.name}<br/><span>创业研讨</span></h1>
              <p>{topic.intro}</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => goTo(topic.path==='/embodied-ai'?'quick-start':'background')}>{topic.path==='/embodied-ai'?'选择研讨题目':'进入共享背景'}<ArrowDown size={17}/></button>
                <button className="text-button" onClick={() => goTo('library')}>浏览技术卡<ArrowUpRight size={17}/></button>
                {topic.path==='/embodied-ai' && <button className="text-button" onClick={()=>goTo('sorting-lab')}>试一试订单分拣 ↓</button>}
              </div>
            </div>
            <LoopDiagram topic={topic}/>
          </div>
          <div className="hero-stats">
            <div><strong>06</strong><span>张背景卡<small>每个场景有三个问题</small></span></div>
            <div><strong>{cards.length}</strong><span>张技术证据卡<small>事实与边界并列</small></span></div>
            <div><strong>02</strong><span>张小组深读<small>由成员领读讲解</small></span></div>
            <div><strong>01</strong><span>个创业方案<small>明确最危险假设</small></span></div>
          </div>
        </section>

        <Sprint path={topic.path} problems={catalogue.problems} cards={cards} selected={selectedCards} start={(problem,ids)=>{
          setSelectedCards(ids)
          setProblemId(problem.id)
          setQuery('')
          setCategory('全部')
          setRecommendedOnly(true)
          requestAnimationFrame(()=>goTo('library'))
        }}/>
        {topic.path==='/embodied-ai' && <SortingLab onAppend={note=>{
          if(!canvas.evidence.includes(note)) updateCanvas('evidence',[canvas.evidence,note].filter(Boolean).join('\n'))
          setToast('记录已加入证据与边界，请存入个人账号')
          goTo('canvas')
        }}/>}
        <Guide path={topic.path}/>
        <section className="brief-section" id="background">
          <div className="page-width">
            <SectionTitle eyebrow="01 / BACKGROUND" title="共享背景" intro={topic.question}/>
            <BackgroundExplorer catalogue={{...catalogue,sources}} selectedId={currentScene.id} selectedProblemId={currentProblem.id}
              onSelect={(id, navigate) => choose(id === currentScene.id ? currentProblem.id : catalogue.problems.find(p=>p.backgroundId===id)!.id, navigate?'library':'problems')}
              onSelectProblem={(_,id)=>choose(id,'library')}/>
            <details className="intro-chapters"><summary>补充阅读 · 用五个例子理解{topic.name}</summary>
            <nav className="brief-contents" aria-label="共享背景目录">
              {background.map(([title],i) => <button key={title} onClick={() => goTo('chapter-'+i)}>{title}<ArrowDown size={13}/></button>)}
            </nav>
            {background.map(([title,body,example],i) =>
              <article className="chapter" id={'chapter-'+i} key={title}>
                <h3>{title}</h3><p>{body}</p><aside>{example}</aside>
              </article>)}
            </details>
          </div>
        </section>

        <section className="problems-section page-width" id="problems">
          <SectionTitle eyebrow="02 / PROBLEM" title={currentScene.title} intro="从三条线索中选一条。明确谁在什么流程中遇到困难，以及怎样判断方案有效。" side={<div className="rule-chip"><Users size={17} />自主选题</div>} />
          <div className="problem-layout">
            <div className="problem-list">
              {problems.map((problem) => <button key={problem.id} onClick={() => choose(problem.id,'')} className={problemId === problem.id ? 'problem-tab active' : 'problem-tab'}><span>{problem.number}</span><div><strong>{problem.title}</strong><p>{problem.short}</p></div><ChevronRight size={20} /></button>)}
            </div>
            <article className="problem-detail" key={currentProblem.id}>
              <div className="problem-detail-top"><span>问题线索 {currentProblem.number}</span><span>待验证</span></div>
              <h3>{currentProblem.title}</h3>
              <p className="problem-context">{currentProblem.short}</p>
              <dl><div><dt>相关角色</dt><dd>{currentProblem.users}</dd></div><div><dt>最危险的需求假设</dt><dd>{currentProblem.assumption}</dd></div></dl>
              <div className="problem-questions">{currentProblem.questions.map((question, index) => <p key={question}><span>Q{index + 1}</span>{question}</p>)}</div>
              <div className="recommended"><span>建议从这些卡开始</span><div>{currentProblem.cardIds.map((id) => { const card = cards.find((item) => item.id === id)!; return <button key={id} onClick={() => setActiveCard(card)}>{card.index} {card.title}<ArrowUpRight size={14} /></button> })}</div></div>
            </article>
          </div>
        </section>

        <section className="library-section" id="library">
          <div className="page-width">
            <SectionTitle eyebrow="03 / TECHNOLOGY" title="技术卡片" intro="找出标记为“已选”的两张卡。每位领读人用 60 秒解释这项技术解决什么问题、证据来自哪里，以及它做不到什么。" side={<div className="selected-counter"><strong>{selectedCards.length}</strong><span>/ 3 张已选</span></div>} />
            <button className="button secondary" aria-pressed={recommendedOnly} onClick={()=>{setCategory('全部');setQuery('');setRecommendedOnly(!recommendedOnly)}}>
              {recommendedOnly?'显示全部技术卡':'只看推荐技术'} · {currentProblem.title}
            </button>
            <div className="library-tools">
              <div className="category-filter">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}{item !== '全部' && <span>{cards.filter((card) => card.category === item).length}</span>}</button>)}</div>
              <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索技术、设备或参数" aria-label="搜索技术卡" />{query && <button onClick={() => setQuery('')} aria-label="清空搜索"><X size={16} /></button>}</label>
            </div>
            <div className="library-caption"><span>显示 {filteredCards.length} 张技术卡</span><span><span className="live-dot" />参数须与来源和适用条件一起阅读</span></div>
            <div className="tech-grid">
              {filteredCards.map((card) => {
                const Icon = topic.icon
                const isSelected = selectedCards.includes(card.id)
                return <article className={isSelected ? 'tech-card selected' : 'tech-card'} key={card.id} style={{ '--card-accent': topic.color } as React.CSSProperties}>
                  <div className="tech-card-top"><span className="tech-index">{card.index}</span><span className="tech-category"><Icon size={15} />{card.category}</span>{isSelected && <span className="selected-badge"><Check size={13} />已选</span>}</div>
                  <h3>{card.title}</h3><h4>{card.subtitle}</h4><p>{card.summary}</p>
                  <div className="plain-card-content">
                    {([
                      ['是什么', card.plain.what],
                      ['优势', card.plain.advantage],
                      ['劣势 / 问题', card.plain.drawback],
                      ['能解决什么', card.plain.solves],
                    ]).map(([label, text]) => <section key={label}><span>{label}</span><p>{text}</p></section>)}
                  </div>
                  <div className="tech-status"><span className="live-dot" />{card.sourceIds.join(" · ")}</div>
                  <div className="tech-card-actions"><button onClick={() => setActiveCard(card)}>展开技术卡<ArrowUpRight size={16} /></button><button className={isSelected ? 'add-button added' : 'add-button'} onClick={() => toggleCard(card.id)} aria-label={isSelected ? `移除 ${card.title}` : `选择 ${card.title}`}>{isSelected ? <Check size={17} /> : <Plus size={17} />}</button></div>
                </article>
              })}
            </div>
            {filteredCards.length === 0 && <div className="empty-state"><Search size={28} /><strong>没有找到匹配的技术卡</strong><button onClick={() => { setQuery(''); setCategory('全部') }}>重置筛选</button></div>}

            <div className="benchmark-bar">
              <button onClick={() => setShowBenchmark(!showBenchmark)} aria-expanded={showBenchmark}><span><Layers3 size={19} /><strong>{benchmark.title}</strong><small>查看指标和对照条件</small></span><ChevronDown size={20} className={showBenchmark ? 'rotated' : ''} /></button>
              {showBenchmark && <Benchmark material={material}/>}
            </div>
          </div>
        </section>

        <section className="reading-section page-width" id="reading">
          <SectionTitle eyebrow="04 / READING" title="研读讲解" intro="领读人各选一张卡，找到原文里的表格、图或条款。先讲证据，再说一个它回答不了的问题。请同伴用自己的话复述，记下出处。" />
          <div className="reading-layout">
            <div className="reading-board">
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
            <div className="sixty-seconds">
              <div className="timer-mark"><Timer size={27} /><span>60<small>秒 / 张</small></span></div>
              <h3>60 秒领读</h3>
              <ol>{[
                ['核心事实', '这项技术具体做什么？用在哪个环节？'],
                ['关键参数', '只选 2 个与方案最相关的数字，并说明测试条件。'],
                ['不足', '在用户、场景或工程上，最明显的短板是什么？'],
                ['创业启发', '它可能替代谁的工作，或创造什么新价值？'],
                ['不能推出', '哪些结论超出了论文或厂商资料的证据？'],
              ].map(([title, text], index) => <li key={title}><span>{index + 1}</span><div><strong>{title}</strong><p>{text}</p></div></li>)}</ol>
            </div>
            <aside className="role-board">
              <div className="article-label">建议角色 / 可按人数兼任</div>
              {['A 主持兼计时，明确用户与问题', 'B 领读第一张卡，解释原文证据', 'C 领读第二张卡，追问适用条件', 'D 记录方案，代表小组路演'].map((role, index) => <div key={role}><span>0{index + 1}</span>{role}</div>)}
              <p><ShieldAlert size={16} />领读不是“技术说了算”，每个角色都有否决不合理假设的责任。</p>
            </aside>
          </div>
        </section>

        <section className="prompts-section" id="prompts">
          <div className="page-width">
            <SectionTitle eyebrow="05 / QUESTIONS" title="工程质询" intro="30 分钟场次只选一组最可能推翻方案的问题。讨论后再勾选，把缺少的证据、要测的指标或需要访谈的人写入画布。" side={<div className="rule-chip"><CheckCircle2 size={17} />已讨论 {checkedPrompts.length} / 5</div>} />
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
                <div className="note-sketch"><Microchip size={48} strokeWidth={1} /><span className="dimension horizontal">验证成本？</span><span className="dimension vertical">失败条件？</span><span className="sketch-label">CONTEXT<br />IS A<br />CONSTRAINT</span></div>
                <h3>系统约束</h3>
                <p>{topic.intro} 写下一个可测的失败条件，并说明由谁判定。</p>
                <div><span>不知道时，请写：</span><strong>“需要向 ____ 查证 ____，通过 ____ 实测。”</strong></div>
              </aside>
            </div>
          </div>
        </section>

        <section className="canvas-section page-width" id="canvas">
          <SectionTitle eyebrow="06 / VENTURE" title={topic.name+" · 创业方案"} intro="填写证据与未知项，确定未来七天可以完成的验证。"  />
          <Records progress={progress}/>
          <div className="canvas-toolbar">
            <div><span>当前问题线索</span><strong>{currentProblem.number} · {currentProblem.title}</strong></div>
            <button className="button secondary" onClick={importProblem}><ArrowDown size={16} />带入问题与已选技术</button>
            <button className="button ghost" onClick={printCanvas}><Printer size={16} />打印画布</button>
          </div>
          <div className="venture-canvas">
            <label className="canvas-field field-problem"><span><i>01</i>具体问题<small>谁在什么流程中遇到什么困难？</small></span><span className="print-answer">{canvas.problem}</span><textarea value={canvas.problem} onChange={(e) => updateCanvas('problem', e.target.value)} placeholder={currentProblem.short} /></label>
            <label className="canvas-field field-user"><span><i>02</i>用户与角色<small>使用 / 受益 / 付费 / 维护</small></span><span className="print-answer">{canvas.user}</span><textarea value={canvas.user} onChange={(e) => updateCanvas('user', e.target.value)} placeholder="使用者：……&#10;受益者：……&#10;采购或付费者：……&#10;维护与监督者：……" /></label>
            <label className="canvas-field field-solution"><span><i>03</i>技术组合与闭环<small>{topic.steps.join(" → ")}</small></span><span className="print-answer">{canvas.solution}</span><textarea value={canvas.solution} onChange={(e) => updateCanvas('solution', e.target.value)} placeholder={topic.steps.join(" → ")} /></label>
            <label className="canvas-field field-alternative"><span><i>04</i>现有替代与增量价值<small>为什么不是更简单的方案？</small></span><span className="print-answer">{canvas.alternative}</span><textarea value={canvas.alternative} onChange={(e) => updateCanvas('alternative', e.target.value)} placeholder="现有做法：……&#10;我们的增量：……&#10;新增成本与风险：……" /></label>
            <label className="canvas-field field-evidence"><span><i>05</i>证据与边界<small>什么已知，什么仍不知道？</small></span><span className="print-answer">{canvas.evidence}</span><textarea value={canvas.evidence} onChange={(e) => updateCanvas('evidence', e.target.value)} placeholder="支持的原始资料：……&#10;适用人群与测试条件：……&#10;不能由此推出的结论：……" /></label>
            <label className="canvas-field field-risk"><span><i>06</i>最危险假设<small>哪一个错了，方案就不成立？</small></span><span className="print-answer">{canvas.risk}</span><textarea value={canvas.risk} onChange={(e) => updateCanvas('risk', e.target.value)} placeholder="我们假设……如果用户访谈 / 实验显示……，则放弃或转向。" /></label>
            <label className="canvas-field field-test"><span><i>07</i>7 天验证行动<small>最小、最快、能推翻假设的一步</small></span><span className="print-answer">{canvas.test}</span><textarea value={canvas.test} onChange={(e) => updateCanvas('test', e.target.value)} placeholder="在 7 天内，我们将访谈 / 测量……&#10;样本或场景：……&#10;通过线与否决线：……" /></label>
          </div>
          <div className="pitch-template">
            <span>一句话路演</span>
            <p>我们为<strong>［具体用户］</strong>，在<strong>［具体场景］</strong>中，用<strong>［技术组合］</strong>解决<strong>［具体问题］</strong>；相比<strong>［现有替代］</strong>，我们带来的可测量增量是<strong>［结果指标］</strong>。当前最危险假设是<strong>［假设］</strong>，我们将用<strong>［7 天行动］</strong>验证。</p>
          </div>
          <div className="canvas-bottom"><p><ShieldAlert size={16} />清空只影响当前画布，已存入账号的版本可随时恢复。</p>{clearConfirm ? <div className="clear-confirm"><span>确定清空全部填写内容？</span><button onClick={clearCanvas}>确定清空</button><button onClick={() => setClearConfirm(false)}>取消</button></div> : <button className="clear-button" onClick={() => setClearConfirm(true)}><RotateCcw size={15} />清空画布</button>}</div>
        </section>

        <section className="sources-section" id="sources">
          <div className="page-width">
            <SectionTitle eyebrow="07 / SOURCES" title="资料来源" intro="阅读时记录版本、页码和适用条件。把原文中的实测结果与小组提出的商业假设分开。" />
            <div className="source-list">
              {sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="source-row"><span className="source-id">{source.id}</span><span className={`source-kind ${source.kind === '同行评审' ? 'peer' : source.kind === '复现基准' ? 'benchmark' : 'vendor'}`}>{source.kind}</span><span className="source-title"><strong>{source.title}</strong><small>{source.publisher} · {source.year}</small></span><ExternalLink size={17} /></a>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width"><div className="footer-brand"><topic.icon size={28} strokeWidth={1.3} /><strong>LabSide 创业营</strong></div><p>从前沿科技，到真实创业</p><button onClick={() => goTo('top')}>回到顶部<ArrowUpRight size={16} /></button></div>
      </footer>

      {activeCard && <TechModal material={material} card={activeCard} onClose={() => setActiveCard(null)} selected={selectedCards.includes(activeCard.id)} onToggle={() => toggleCard(activeCard.id)} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  )
}

