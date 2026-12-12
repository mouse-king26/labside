export type Material = {
  background: [string, string, string][]
  problems: {
    title: string
    short: string
    users: string
    assumption: string
    questions: string[]
    cardIds: string[]
  }[]
  cards: {
    id: string
    category: string
    title: string
    subtitle: string
    summary: string
    facts: { label: string; value: string }[]
    limitations: string[]
    venture: string
    notConclude: string
    prompts: string[]
    sourceIds: string[]
  }[]
  sources: {
    id: string
    title: string
    publisher: string
    year: string
    kind: string
    url: string
  }[]
  promptGroups: { title: string; label: string; questions: string[] }[]
  benchmark: {
    title: string
    note: string
    headers: string[]
    rows: string[][]
    sourceIds: string[]
  }
}
