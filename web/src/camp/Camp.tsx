import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { api, type WorkshopRecord } from '../api';
import { topics } from './topics';
import camp from './camp.css?inline';
import base from './index.css?inline';

export const campStyles = base + camp;

const steps = [
  ['选定问题','6–8 人组队，读完共享背景，选定一位用户和一个具体困难。'],
  ['研读技术','挑选 2–3 张技术卡，每张用 60 秒讲清关键参数和适用条件。'],
  ['交叉质询','从工程、现场和商业角度追问，把缺少的证据逐条记下来。'],
  ['完成路演','填好创业画布，提出一个能在 7 天内验证或推翻的假设。'],
];

export default function Camp() {
  const registration = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();

  const [records, setRecords] = useState<WorkshopRecord[]>([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    window.scrollTo(0,0);
    api.records().then(setRecords).catch(() => setError(true));
  }, []);

  return <div className="camp page-width">
    <title>LabSide 创业营 · 会员活动</title>
    <style>{campStyles}</style>
    <header>
      <Link className="return-card" to="/"><ArrowLeft size={18} aria-hidden="true"/>返回身份卡</Link>
      <nav><a href="#topics">科技主题</a><a href="#process">研讨流程</a><a href="#references">资料说明</a></nav>
      <button className="button primary" onClick={() => registration.current?.showModal()}>
        报名待开放 <ArrowUpRight size={16}/>
      </button>
    </header>
    <main>
      <section className="camp-lead">
        <h1>LabSide <span>创业营</span></h1>
        <p>第一次读论文？从一个生活问题开始，看懂一张表，再和队友设计一个能在 7 天内完成的小实验。</p>
      </section>
      <section id="topics" className="topic-list" aria-label="科技主题">
        {topics.map(topic => <button key={topic.path} onClick={() => navigate('/activity' + topic.path)} style={{'--accent':topic.color} as React.CSSProperties}>
          <div className="cover"/>
          <div className="caption">
            <small>{topic.english}</small>
            <h2>{topic.name}<ArrowUpRight/></h2>
            <p>{topic.question}</p>
            <span className="record-link">{records.some(item => item.topic === topic.path) ? '继续研讨 · 查看存档' : '从零开始阅读'} →</span>
          </div>
        </button>)}
      </section>
      <section className="my-activity">
        <h2>我的研讨记录</h2>
        <p>{error ? '读取失败，请刷新重试。' : '在主题页的创业方案区点击“存入个人账号”。存档仅本人可见，进入对应主题可以恢复历史版本。'}</p>
        {topics.map(topic => {
          const versions = records.filter(item => item.topic === topic.path);
          const last = versions[0];
          return last && <Link key={topic.path} to={'/activity'+topic.path} state={{showRecords:true}}>
            <strong>{topic.name} · {versions.length} 份</strong>
            <span>{new Date(last.createdAt).toLocaleString('zh-CN')}　查看 →</span>
          </Link>
        })}
      </section>
      <section id="process">
        <h2>研讨流程</h2>
        <ol>{steps.map(([title,description],i) => <li key={title}>
          <h3><span>0{i+1}</span>{title}</h3><p>{description}</p>
        </li>)}</ol>
      </section>
    </main>
    <footer id="references">
      <h2>资料说明</h2>
      <p>每张技术卡都附原始资料。请核对论文实验条件、产品版本与政策适用地区。课堂案例供讨论，客户需求与支付意愿仍需访谈验证。</p>
    </footer>
    <dialog className="registration" ref={registration} aria-labelledby="signup-title">
      <h2 id="signup-title">报名待开放</h2>
      <p>活动时间、地点和报名链接将在确认后公布。欢迎先选一个主题研读。</p>
      <form method="dialog"><button className="button primary">知道了</button></form>
    </dialog>
  </div>
}
