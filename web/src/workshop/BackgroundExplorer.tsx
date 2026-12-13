import { createContext, useContext, useEffect, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronRight, Circle, ExternalLink, FlaskConical, Lightbulb, ShieldAlert, X } from 'lucide-react'
import type { Background, VentureProblem, EvidenceItem } from './backgrounds'
type Catalogue = {
  backgrounds: Background[]
  problems: VentureProblem[]
  sources: {id:string; url:string; title:string}[]
}
const Library = createContext<Catalogue | null>(null)
function useLibrary() {
  const value = useContext(Library)
  if (!value) throw new Error('Missing background catalogue')
  return value
}

type BackgroundExplorerProps = {
  selectedId: string | null
  selectedProblemId: string | null
  onSelect: (id: string, navigate?: boolean) => void
  onSelectProblem: (backgroundId: string, problemId: string) => void
}

type BackgroundModalProps = BackgroundExplorerProps & {
  backgroundId: string
  onClose: () => void
}

function EvidenceText({ item }: { item: EvidenceItem }) {
  const {sources} = useLibrary()
  const itemSources = sources.filter((source) => item.sourceIds?.includes(source.id))
  return (
    <div className="evidence-item">
      {item.label && <span className="solution-label">{item.label}</span>}
      <p>
        {item.text}
        {itemSources.map((source) => (
          <a className="evidence-link" key={source.id} href={source.url} target="_blank" rel="noreferrer" title={source.title}>
            {source.id} 原文<ArrowUpRight size={12} />
          </a>
        ))}
      </p>
    </div>
  )
}

function BackgroundModal({ backgroundId, selectedId, selectedProblemId, onSelect, onSelectProblem, onClose }: BackgroundModalProps) {
  const {backgrounds, problems} = useLibrary()
  const background = backgrounds.find((item) => item.id === backgroundId)!
  const backgroundProblems = problems.filter(problem => problem.backgroundId === background.id)
  const isSelected = selectedId === background.id

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
      previousFocus?.focus()
    }
  }, [onClose])

  const sections = [
    { id: 'context', title: '场景与角色', subtitle: '谁在什么场景下遇到了什么困难', icon: Circle, items: background.context },
    { id: 'reality', title: '真实现状', subtitle: '今天大家怎么做？', icon: CheckCircle2, items: background.reality },
    { id: 'gaps', title: '现有不足', subtitle: '哪些环节仍未解决，为什么值得探索', icon: ShieldAlert, items: background.gaps },
    { id: 'solutions', title: '已有解决方案', subtitle: '先了解现有做法，再考虑是否需要新技术', icon: BookOpen, items: background.solutions },
  ]

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="tech-modal background-modal" role="dialog" aria-modal="true" aria-labelledby="background-modal-title">
        <div className="modal-topline" style={{ background: background.accent }} />
        <header className="modal-header">
          <div><span className="tech-index">背景卡 {background.index} / 场景详情</span><h3 id="background-modal-title">{background.title}</h3><p>{background.english}</p></div>
          <button className="icon-button" onClick={onClose} aria-label="关闭背景详情" autoFocus><X size={21} /></button>
        </header>
        <div className="modal-scroll">
          <p className="background-modal-lead">{background.summary}</p>
          <div className="background-evidence-key" aria-label="内容标记说明">
            <span><i className="known" />原文与资料</span>
            <span><i className="unknown" />待访谈验证</span>
            <span><i className="hint" />工程与验证提示</span>
          </div>
          {sections.map(({ id, title, subtitle, icon: Icon, items }, index) => (
            <section className="background-detail-section" id={`background-${background.id}-${id}`} key={id}>
              <div className="background-detail-heading"><span>0{index + 1}</span><div><h4>{title}</h4><p>{subtitle}</p></div><Icon size={19} /></div>
              <div className={id === 'solutions' ? 'solution-list' : ''}>
                {items.map((item) => <EvidenceText item={item} key={`${item.label ?? ''}-${item.text}`} />)}
              </div>
            </section>
          ))}
          <section className="background-detail-section background-problem-section">
            <div className="background-detail-heading"><span>05</span><div><h4>可切入的问题</h4><p>都是待验证假设；每条附上算法、硬件、服务或验证提示</p></div><FlaskConical size={19} /></div>
            <div className="background-problem-list">
              {backgroundProblems.map((problem) => {
                const isCurrentProblem = isSelected && selectedProblemId === problem.id
                return (
                  <article className={isCurrentProblem ? 'current' : ''} key={problem.id}>
                    <div className="background-problem-title"><span>{problem.number}</span><div><h5>{problem.title}</h5><p>{problem.short}</p></div>{isCurrentProblem && <small><Check size={12} />当前问题</small>}</div>
                    <div className="problem-hints">
                      {problem.hints.map((hint) => <div key={hint.label}><Lightbulb size={15} /><span><strong>{hint.label}提示</strong>{hint.text}</span></div>)}
                    </div>
                    <button className="background-problem-select" onClick={() => { onSelectProblem(background.id, problem.id); onClose() }} aria-pressed={isCurrentProblem}>
                      {isCurrentProblem ? '用当前问题组合技术' : '选择这个问题'}<ChevronRight size={15} />
                    </button>
                  </article>
                )
              })}
            </div>
          </section>
          <section className="background-detail-section background-boundary-section">
            <div className="background-detail-heading"><span>06</span><div><h4>安全与证据边界</h4><p>哪些结论需要更多证据？</p></div><ShieldAlert size={19} /></div>
            {background.boundaries.map((item) => <EvidenceText item={item} key={item.text} />)}
          </section>
          <div className="background-next-step"><div><span>选择之后的衔接</span><strong>在上方选择一个问题 → 组合技术 → 填写创业画布</strong></div><ArrowDown size={19} /></div>
        </div>
        <footer className="modal-footer">
          <span>{isSelected ? '可直接使用当前问题，或在上方换一个问题。' : '只选背景也可以；默认使用该方向的第一个问题。'}</span>
          <button className={isSelected ? 'button secondary' : 'button primary'} onClick={() => { onSelect(background.id, true); onClose() }}>
            {isSelected ? <Check size={17} /> : <ChevronRight size={17} />}{isSelected ? '继续当前背景' : '选背景并看技术'}
          </button>
        </footer>
      </section>
    </div>
  )
}

export default function BackgroundExplorer({catalogue,...props}: BackgroundExplorerProps & {catalogue: Catalogue}) {
  return <Library.Provider value={catalogue}><Explorer {...props}/></Library.Provider>
}

function Explorer({ selectedId, selectedProblemId, onSelect, onSelectProblem }: BackgroundExplorerProps) {
  const [activeBackgroundId, setActiveBackgroundId] = useState<string | null>(null)
  const {backgrounds} = useLibrary()
  const selected = backgrounds.find((item) => item.id === selectedId) ?? null

  return (
    <>
      <div className="background-focus">
        {selected ? <>
          <div><span>本组当前背景</span><strong>{selected.title}</strong><p>{selected.summary}</p></div>
          <button className="text-button" onClick={() => setActiveBackgroundId(selected.id)}>查看问题与提示<ArrowDown size={15} /></button>
        </> : <div><span>本组当前背景</span><strong>尚未选择</strong><p>请先打开下方背景卡，了解详情后自主选择背景和问题。</p></div>}
      </div>
      <div className="background-selection-note"><span><CheckCircle2 size={16} />任选一个场景，比较现有办法与新方案</span><span>打开详情后，沿编号来源核查原文</span></div>
      <div className="background-grid">
        {backgrounds.map((background) => {
          const isSelected = background.id === selected?.id
          return (
            <article className={isSelected ? 'background-card selected' : 'background-card'} key={background.id} style={{ '--background-accent': background.accent } as CSSProperties}>
              <button className="background-card-main" onClick={() => setActiveBackgroundId(background.id)} aria-label={`查看${background.title}详情`}>
                <div className="background-card-top"><span>{background.index}</span><small>{background.english}</small>{isSelected && <span className="selected-badge"><Check size={13} />当前</span>}</div>
                <h3>{background.title}</h3>
                <p>{background.summary}</p>
                <div className="background-tags">{background.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <span className="background-detail-link">查看现状、方案与问题提示<ArrowUpRight size={16} /></span>
              </button>
              <div className="background-card-footer"><span>3 个可讨论问题</span><button className={isSelected ? 'selected' : ''} onClick={() => onSelect(background.id)} aria-pressed={isSelected}>{isSelected ? <Check size={14} /> : <ChevronRight size={14} />}{isSelected ? '已选择' : '选择此背景'}</button></div>
            </article>
          )
        })}
      </div>
      <div className="background-method-note"><ShieldAlert size={18} /><p><strong>先验证需求，再组合技术。</strong>“待访谈验证”表示需求假设，不是已证实事实；技术卡里的实验结果能否用于这个场景，还需要现场验证。</p></div>
      {activeBackgroundId && <BackgroundModal backgroundId={activeBackgroundId} selectedId={selected?.id ?? null} selectedProblemId={selectedProblemId} onSelect={onSelect} onSelectProblem={onSelectProblem} onClose={() => setActiveBackgroundId(null)} />}
      <span className="background-source-note"><ExternalLink size={13} />全部来源也汇总在页面末尾“资料来源”</span>
    </>
  )
}
