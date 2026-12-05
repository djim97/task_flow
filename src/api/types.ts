export type TaskStatus = 'TODO' | 'DOING' | 'DONE'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'
export type Role = 'OWNER' | 'MEMBER'

export interface Task {
  id: number
  projectId: number
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  assigneeId: number | null
  dueDate: string | null
  createdAt: string
}

export type TaskDraft = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>

export interface User {
  id: number
  name: string
  email: string
}

export interface Project {
  id: number
  name: string
  description: string
  ownerId: number
}

export interface Membership {
  id: number
  projectId: number
  userId: number
  role: Role
}

export interface MembershipWithProject extends Membership {
  project: Project
}

export interface Comment {
  id: number
  taskId: number
  userId: number
  body: string
  createdAt: string
}

export interface CommentWithUser extends Comment {
  user: User
}
