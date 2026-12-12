import type { useProgress } from './progress'

export default function Records({ progress }: { progress: ReturnType<typeof useProgress> }) {
  const { records, archive, busy, resume, message, saveError } = progress
  return <div className="personal-records">
    <div>
      <strong>我的研讨记录</strong>
      <p>{saveError ? '本机草稿不可用，请及时存入账号。' : '本机自动保存草稿。换设备前请存入账号，只有你能在会员站查看。'}</p>
      <p role="status">{message}</p>
    </div>
    <button className="button primary" disabled={busy} onClick={archive}>{busy ? '处理中…' : '存入个人账号'}</button>
    <details className="draft-import">
      <summary>从独立活动页导入草稿</summary>
      <p>在原浏览器打开同一主题，进入“创业方案”，点“导出至会员站”。在这里选择下载的 JSON 文件。</p>
      <input type="file" aria-label="导入同主题草稿" accept=".json" disabled={busy} onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) void progress.importFile(file)
      }}/>
    </details>
    {records.length > 0 && <details>
      <summary>查看历史版本（{records.length}）</summary>
      {records.map(record => <button key={record.id} disabled={busy} onClick={() => resume(record.id)}>
        <span>{new Date(record.createdAt).toLocaleString('zh-CN')} · {record.problem.slice(0,42) || '研读清单与草稿'}</span>
        <strong>恢复</strong>
      </button>)}
    </details>}
  </div>
}
