import { useEffect, useState } from 'react'
import { api, type WorkshopRecord } from '../api'

export type CanvasData = {
  problem: string
  user: string
  solution: string
  alternative: string
  evidence: string
  risk: string
  test: string
}

export const emptyCanvas: CanvasData = {
  problem: '', user: '', solution: '', alternative: '', evidence: '', risk: '', test: '',
}

const canvasKeys = ['problem', 'user', 'solution', 'alternative', 'evidence', 'risk', 'test'] as const

type Progress = {
  selectedCards: string[]
  problemId: string
  checkedPrompts: string[]
  leaders: Record<string, string>
  canvas: CanvasData
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string') && value.length <= 3
}

function parseProgress(value: unknown): Progress | null {
  if (typeof value !== 'object' || value === null) return null
  const record = value as Record<string, unknown>
  if (!isStringArray(record.selectedCards)) return null
  if (typeof record.problemId !== 'string') return null
  if (!Array.isArray(record.checkedPrompts) || !record.checkedPrompts.every((item) => typeof item === 'string')) return null
  const leaders: Record<string, string> = {}
  if (typeof record.leaders === 'object' && record.leaders !== null) {
    for (const [k, v] of Object.entries(record.leaders as Record<string, unknown>)) {
      if (typeof v !== 'string') return null
      leaders[k] = v
    }
  }
  const canvasValue = record.canvas
  if (typeof canvasValue !== 'object' || canvasValue === null) return null
  const canvasRecord = canvasValue as Record<string, unknown>
  const canvas = {} as CanvasData
  for (const field of canvasKeys) {
    const raw = canvasRecord[field]
    if (typeof raw !== 'string') return null
    canvas[field] = raw
  }
  return { selectedCards: record.selectedCards, problemId: record.problemId, checkedPrompts: record.checkedPrompts, leaders, canvas }
}

function readDraft(key: string, username: string, topic: string) {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return parseProgress(JSON.parse(raw))
    if (topic === '/bci') {
      const read = (field: string, fallback: unknown) => {
        const entry = localStorage.getItem(JSON.stringify(username) + ':bci-' + field)
        return entry === null ? fallback : JSON.parse(entry)
      }
      return parseProgress({
        selectedCards: read('selected-cards', ['eeg-tcnet','fes']),
        problemId: read('problem-id', 'P1'),
        canvas: read('venture-canvas', emptyCanvas),
        checkedPrompts: [], leaders: {},
      })
    }
  } catch {
    return null
  }
}

export function useProgress(username: string, topic: string) {
  const key = 'labside:v2:' + JSON.stringify(username) + ':' + topic
  const [initial] = useState(() => readDraft(key, username, topic))
  const [selectedCards, setSelectedCards] = useState(initial?.selectedCards ?? [])
  const [problemId, setProblemId] = useState(initial?.problemId ?? (topic === '/bci' ? '' : 'P1'))
  const [checkedPrompts, setCheckedPrompts] = useState(initial?.checkedPrompts ?? [])
  const [leaders, setLeaders] = useState(initial?.leaders ?? {})
  const [canvas, setCanvas] = useState(initial?.canvas ?? emptyCanvas)
  const [saveError, setSaveError] = useState(initial === null)
  const [records, setRecords] = useState<WorkshopRecord[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const snapshot = { selectedCards, problemId, checkedPrompts, leaders, canvas }
  const draft = JSON.stringify(snapshot)
  useEffect(() => {
    if (initial === null) return
    try {
      localStorage.setItem(key, draft)
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [initial, key, draft])

  useEffect(() => {
    let active = true
    api.records().then(items => {
      if (active) setRecords(items.filter(item => item.topic === topic))
    }).catch(() => {
      if (active) setMessage('暂时无法读取历史版本，请刷新重试。')
    })
    return () => { active = false }
  }, [topic])

  async function storeVersion(value: Progress) {
    const { id } = await api.saveRecord(username, topic, value)
    setRecords(previous => previous.some(item => item.id === id) ? previous : [
      { id, topic, problem: value.canvas.problem, createdAt: new Date().toISOString() }, ...previous,
    ])
  }

  async function importFile(file: File) {
    setBusy(true)
    try {
      if (file.size > 256 * 1024) throw new Error()
      const data = JSON.parse(await file.text())
      const value = parseProgress(data.snapshot)
      if (data.format !== 'labside-1' || data.topic !== topic || !value) {
        setMessage('请选择从独立活动页导出的同主题 JSON 文件。')
        return
      }
      if (!confirm('将这份记录存到当前会员账号？当前草稿会保留。')) return
      await storeVersion(value)
      setMessage('已保存导入记录，请在历史版本中选择恢复。')
    } catch {
      setMessage('导入失败，请检查文件大小、格式和网络。原记录已保留。')
    } finally {
      setBusy(false)
    }
  }

  async function archive() {
    setBusy(true)
    try {
      await storeVersion(snapshot)
      setMessage('已将点击时的版本存入个人账号。')
    } catch {
      setMessage('存档失败，请检查登录状态与网络后重试。')
    } finally {
      setBusy(false)
    }
  }

  async function resume(id: number) {
    if (!confirm('先将当前草稿存为一个版本，再载入所选历史记录？')) return
    setBusy(true)
    try {
      const record = await api.record(id)
      const next = parseProgress(record.snapshot)
      if (!next || record.topic !== topic) throw new Error()
      await storeVersion(snapshot)
      setSelectedCards(next.selectedCards)
      setProblemId(next.problemId)
      setCheckedPrompts(next.checkedPrompts)
      setLeaders(next.leaders)
      setCanvas(next.canvas)
      setMessage('已恢复到这份记录，可以继续编辑。')
    } catch {
      setMessage('未能完成恢复，已保留当前草稿。')
    } finally {
      setBusy(false)
    }
  }

  return { selectedCards, setSelectedCards, problemId, setProblemId, checkedPrompts, setCheckedPrompts,
    leaders, setLeaders, canvas, setCanvas, saveError, archive, importFile, resume, busy, records, message }
}
