import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { api, type WorkshopRecord } from '../api';
import { topics } from './topics';
import camp from './camp.css?inline';
import base from './index.css?inline';

export const campStyles = base + camp;

const steps = [
  ['0–6 分钟 · 分工选题','选择感兴趣的场景。用一句话讲清谁遇到了什么困难。'],
  ['6–15 分钟 · 读卡质询','两人并行查证，各讲 60 秒。选一组工程问题，找出方案最可能失败的地方。'],
  ['15–21 分钟 · 写画布','带入问题与技术。七格各写一句，写清七天内谁来试、和什么比、什么结果会让你放弃。'],
  ['21–30 分钟 · 互讲存档','轮流分享方案，每轮 3 分钟。最后 3 分钟各自修改并存入个人账号。'],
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
        <p>本期聚焦脑机接口与具身智能。用 30 分钟读懂两张技术卡，从一次小实验里找到值得验证的创业问题。</p>
        <a className="sprint-download" href="/workshop-30min.pdf" target="_blank" rel="noreferrer">查看练习与空白画布 · PDF ↗</a>
      </section>
      <section id="topics" className="topic-list" aria-label="科技主题">
        {topics.filter(t => ['/bci','/embodied-ai'].includes(t.path)).map(topic => <button key={topic.path} onClick={() => navigate('/activity' + topic.path)} style={{'--accent':topic.color} as React.CSSProperties}>
          <div className="cover"/>
          <div className="caption">
            <small>{topic.english}</small>
            <h2>{topic.name}<ArrowUpRight/></h2>
            <p>{topic.question}</p>
            <span className="record-link">{records.some(item => item.topic === topic.path) ? '继续研讨 · 查看存档' : '从零开始阅读'} →</span>
          </div>
        </button>)}
      </section>
      <details className="after-class">
        <summary>课后拓展 · 世界模型与新型储能</summary>
        {topics.filter(t => ['/world-model','/energy-storage'].includes(t.path)).map(t =>
          <Link key={t.path} to={'/activity'+t.path}><strong>{t.name} ↗</strong>{t.question}</Link>)}
      </details>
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
