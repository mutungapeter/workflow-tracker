import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../axios'

export const applicationKeys = {
  all:    ['applications'],
  list:   (params) => ['applications', 'list', params],
  detail: (id) => ['applications', id],
}


export const useApplications = (params = {}) =>
  useQuery({
    queryKey: applicationKeys.list(params),
    queryFn: () =>
      apiClient.get('/applications/', { params }).then((r) => r.data),
    keepPreviousData: true,
  })

export const useApplication = (id) =>
  useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () =>
      apiClient.get(`/applications/${id}/`).then((r) => r.data),
    enabled: !!id,
  })


export const useCreateApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) =>
      apiClient.post('/applications/', payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all })
    },
  })
}

export const useUpdateApplication = (id) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) =>
      apiClient.patch(`/applications/${id}/`, payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}

export const useSubmitApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) =>
      apiClient.post(`/applications/${id}/submit/`).then((r) => r.data),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}

export const useStartReview = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) =>
      apiClient.post(`/applications/${id}/start-review/`).then((r) => r.data),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}

export const useRecordDecision = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, decision, comment }) =>
      apiClient.post(`/applications/${id}/decision/`, { decision, comment }).then((r) => r.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}