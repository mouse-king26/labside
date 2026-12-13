import type { VentureProblem } from '../workshop/backgrounds'
import { topics } from './topics'

const tasks = [
  '在纸上画“收到意图”和“需要重试”两个画面。请队友说出下一步，记下误解次数。',
  '模拟一次选字失败。比较直接重试与提示换用开关，记录恢复沟通需要几步。',
  '列出反光、褶皱和遮挡三种情况。哪些可以合成？哪些必须用新拍的视频复核？',
  '画目标框。用同一本书，从同一起点推书脊和书角各三次，记录完全入框次数。',
  '翻到下方的分拣实验，分别在混放和分格的货架上拣货。比较两轮首次选对的订单数。',
  '把纸当衬衫。徒手折和对照模板折各两次，请队友检查尺寸和标签是否同时合格。',
  '用场景中的两档电价算三笔账。把储能方案和可行的错峰排班比较，还能省多少？',
  '算出晚间少买电的金额，扣去白天放弃的售电收入。哪些成本还没算？',
]
type Props = {
  path:string
  problems: VentureProblem[]
  cards: {id:string;title:string}[]
  selected:string[]
  start:(problem:VentureProblem,ids:string[])=>void
}
export default function Sprint({path,problems,cards,selected,start}:Props) {
  const base = topics.findIndex(t=>t.path===path)*2
  return <section id="quick-start" className="page-width sprint">
    <h2>30 分钟研讨 · 自由选题</h2>
    <p>任选一道练习快速开始，或向下浏览全部场景。下面是课堂练习，结果只能用于讨论。</p>
    <div>{[0,1].map(n=>{
      const problem=problems.find(p=>p.id===(n===0?'P1':'P4'))!
      const ids=problem.cardIds.slice(0,2)
      return <article key={problem.id}>
        <small>场景 0{n+1} · 问题 01</small>
        <h3>{problem.title}</h3><p>{tasks[base+n]}</p>
        <strong>{ids.map(id=>cards.find(c=>c.id===id)?.title).join(' ＋ ')}</strong>
        <button className="button primary" onClick={()=>{
          if(selected.some(id=>!ids.includes(id)) && !window.confirm('这会替换研读清单。原画布保留，是否继续？'))return
          start(problem,ids)
        }}>选定题目和两张卡 ↓</button>
      </article>
    })}</div>
    {path==='/embodied-ai' && <a className="text-button" href="#sorting-lab">动手试试 · 订单分拣实验 ↓</a>}
    <p>先在技术区展开卡片，查一条原文。完成质询后，去「创业方案」带入选题，填写并存入个人账号。</p>
  </section>
}
