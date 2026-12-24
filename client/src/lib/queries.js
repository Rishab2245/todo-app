import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api.js'

// Everything lives under one key, so any change refreshes lists, counts and search together
const ROOT = ['todo']
const TASKS = [...ROOT, 'tasks']

export const useWeeks = () => useQuery({ queryKey: [...ROOT, 'weeks'], queryFn: ({ signal }) => api.weeks(signal) })

export const useWeekTasks = (weekStart, enabled = true) =>
  useQuery({
    queryKey: [...TASKS, 'week', weekStart],
    queryFn: ({ signal }) => api.tasksInWeek(weekStart, signal),
    enabled,
  })

export const useSearch = (q) =>
  useQuery({
    queryKey: [...TASKS, 'search', q],
    queryFn: ({ signal }) => api.search(q, signal),
    enabled: q !== '',
    placeholderData: keepPreviousData,
  })

function useTaskMutation(mutationFn) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: ROOT }) })
}

export const useSaveTask = () => useTaskMutation((task) => (task.id ? api.update(task) : api.create(task)))
export const useDeleteTask = () => useTaskMutation(api.remove)

// Ticking a task should feel instant: update cached lists first, roll back if the request fails
export function useToggleTask() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => api.update({ id, status }),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey: TASKS })
      const previous = client.getQueriesData({ queryKey: TASKS })
      client.setQueriesData({ queryKey: TASKS }, (tasks) =>
        tasks?.map((task) => (task.id === id ? { ...task, status } : task)),
      )
      return { previous }
    },
    onError: (_error, _task, context) => context?.previous.forEach(([key, data]) => client.setQueryData(key, data)),
    onSettled: () => client.invalidateQueries({ queryKey: ROOT }),
  })
}
