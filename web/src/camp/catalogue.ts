import type { Scene } from './data/types'
import type { Topic } from './topics'
import type { Background, VentureProblem } from '../workshop/backgrounds'

export function buildCatalogue(scenes: Scene[], topic: Topic) {
  const problems: VentureProblem[] = []
  const backgrounds: Background[] = scenes.map((scene, i) => {
    const id = 'scene-' + (i+1)
    scene.problems.forEach((problem,j) => {
      // The first scene retains P1–P3 for existing drafts and archived versions.
      problems.push({...problem, id:'P'+(3*i+j+1), backgroundId:id, number:'0'+(j+1),
        context:scene.summary, hints:[
          {label:'访谈', text:problem.users},
          {label:'假设', text:problem.assumption},
          ...problem.questions.map((text,n)=>({label:'追问 '+(n+1),text})),
        ]})
    })
    return {id, index:'0'+(i+1),title:scene.title,shortTitle:scene.title,english:topic.english,
      summary:scene.summary, accent:topic.color, tags:scene.tags,
      context:[{text:'涉及的角色包括'+[...new Set(scene.problems.map(p=>p.users))].join('；')+'。'}],
      reality:[{text:scene.reality,sourceIds:scene.sourceIds}],
      gaps:[{text:scene.gap}], solutions:[{label:'对照方案',text:scene.alternative}],
      boundaries:[{text:scene.boundary}]}
  })
  return {backgrounds,problems}
}
