import { reactive } from 'vue'
import { api } from './api'

export const pathways = reactive([])
export const programs = reactive([])

export function registrationClosed(program) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date())
  return program.registration_status === 'closed' || Boolean(program.deadline && program.deadline < today)
}

export async function loadCatalog() {
  const data = await api('catalog')
  const paths = data.paths.map((path) => {
    const topics = data.topics.filter((topic) => topic.pathway_id === path.id)
    const skills = topics
      .slice(0, 3)
      .map((topic) => topic.name)
      .join(', ')
    return { ...path, topics, skills }
  })
  pathways.splice(0, pathways.length, ...paths)
  programs.splice(
    0,
    programs.length,
    ...data.programs.map((program) => {
      const ids = data.links
        .filter((link) => link.program_id === program.id)
        .map((link) => link.pathway_id)
      return { ...program, pathways: paths.filter((path) => ids.includes(path.id)) }
    }),
  )
}

export function external(url) {
  if (!url) return
  try {
    const link = new URL(url)
    if (link.protocol === 'https:' && !link.username && !link.password && !link.hostname.endsWith('example.com')) return link.href
  } catch {
    return
  }
}
