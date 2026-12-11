import type { User } from '../api/types'

export type AuthState =
  | { status: 'anonymous'; token: null; user: null }
  | { status: 'authenticated'; token: string; user: User }

export type AuthAction =
  | { type: 'login'; token: string; user: User }
  | { type: 'logout' }

export const anonymousState: AuthState = {
  status: 'anonymous',
  token: null,
  user: null,
}

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'login':
      return { status: 'authenticated', token: action.token, user: action.user }
    case 'logout':
      return state.status === 'anonymous' ? state : anonymousState
  }
}
