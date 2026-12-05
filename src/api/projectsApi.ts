import { apiGet } from './http'
import type { MembershipWithProject, Project } from './types'

export function getMembershipsByUser(
  userId: number,
  signal?: AbortSignal,
): Promise<MembershipWithProject[]> {
  return apiGet<MembershipWithProject[]>(
    `/memberships?userId=${userId}&_expand=project`,
    signal,
  )
}

export function getProjectById(
  projectId: number,
  signal?: AbortSignal,
): Promise<Project> {
  return apiGet<Project>(`/projects/${projectId}`, signal)
}
