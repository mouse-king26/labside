import { useState } from 'react'
import { Package, RotateCcw } from 'lucide-react'

const products = ['红茶 50g','红茶 80g','红茶 90g','绿茶 50g','绿茶 80g','绿茶 90g']
const orders = [4,0,5,1]
const shelves = [[5,0,4,1,3,2],[0,1,2,3,4,5]]

export default function SortingLab({onAppend}:{onAppend:(note:string)=>void}) {
  const [first,setFirst] = useState(0)
  const [history,setHistory] = useState<number[]>([])
  const size=orders.length
  const round=Math.floor(history.length/size)
  const index=history.length%size
  const shelf=(first+round)%2
  const target=orders[index]!
  const label=(id:number)=>id===0?'混放':'分格'
  const score=(id:number)=>history.slice(id*size,(id+1)*size).filter((pick,i)=>pick===orders[i]).length
  const result=[0,1].map(i=>label((i+first)%2)+' '+score(i)+'/'+size).join('，')
  const last=history[history.length-1]
  const previous=orders[(history.length+size-1)%size]!
  return <section className="page-width pick-lab" id="sorting-lab">
    <small>桌面实验　/　混装订单分拣</small>
    <h2>换一下货架，能少拣错几单？</h2>
    <p>按订单点选茶盒，品名和重量都要对。两轮由同一人完成，每轮四单，每单只点一次。另一位同学可反过来做，看看熟悉题目会不会影响结果。</p>
    {!history.length && <button className="text-button" onClick={()=>setFirst(1-first)}>切换顺序 · 先{label(1-first)}</button>}
    <div className="pick-panel" aria-live="polite">
      {round<2 ? <>
        <div className="pick-order"><span>第 {round+1} 轮 · {label(shelf)}　{index+1}/{size}</span><strong>请取　{products[target]}</strong></div>
        <div className="pick-grid">{shelves[shelf]!.map(id=><button key={id} onClick={()=>setHistory([...history,id])}><Package size={23} aria-hidden/>{products[id]}</button>)}</div>
      </> : <>
        <h3>首次选对　{result}</h3>
        <p>两轮顺序相同，练习效应可能影响结果。想判断分格是否值得，下一次还要测补货时间、复核耗时和返工成本。</p>
        <button className="button primary" onClick={()=>onAppend('人手模拟分拣，按顺序完成两轮。首次选对：'+result+'。仅作流程观察，不能据此估算机器人成功率。')}>追加到画布的「证据与边界」</button>
      </>}
      {last!==undefined && <p>{last===previous?'上一单选对了。':'上一单要取 '+products[previous]+'，你选了 '+products[last]+'。'}{history.length===size?' 第一轮结束，货架已切换。':''}</p>}
    </div>
    <p>这里测的是人读标签时的选择。机器人还得找到物体、稳定抓取、放到目标筐，再复核结果。完成后可将成绩写入画布，刷新前请存入个人账号。</p>
    <button className="text-button" onClick={()=>setHistory([])}><RotateCcw size={15}/>重新实验</button>
  </section>
}
