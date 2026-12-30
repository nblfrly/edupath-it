import { computed, ref } from 'vue'
import { api } from './api'
import { pathways } from './catalog'

export const user = ref(null)
export const isAdmin = computed(() => ['admin', 'super_admin'].includes(user.value?.role))
export const progress = computed(() =>
  (user.value?.progress ?? []).flatMap((entry) => {
    const path = pathways.find((item) => item.id === entry.pathway_id)
    if (!path) return []
    const done = path.topics.filter((topic) => user.value.completed.includes(topic.id))
    const next =
      path.topics.find((topic) => topic.id === entry.skill_id && !done.includes(topic)) ??
      path.topics.find((topic) => !done.includes(topic))
    const percent = Math.round((100 * done.length) / (path.topics.length || 1))
    return [{ path, done, next, percent }]
  }),
)

export async function loadSession() {
  user.value = (await api('session')).user
}

export async function track(skill, done) {
  user.value = (await api('progress', 'PUT', { skill, done })).user
}
