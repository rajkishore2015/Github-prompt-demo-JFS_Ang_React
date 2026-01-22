import type { User, UserCreate, UserUpdate } from '../types'

const BASE_URL = 'http://localhost:8080'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || response.statusText)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const userService = {
  list(): Promise<User[]> {
    return request<User[]>(`${BASE_URL}/users`)
  },
  get(id: number): Promise<User> {
    return request<User>(`${BASE_URL}/users/${id}`)
  },
  create(payload: UserCreate): Promise<User> {
    return request<User>(`${BASE_URL}/users`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  update(id: number, payload: UserUpdate): Promise<User> {
    return request<User>(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
  remove(id: number): Promise<void> {
    return request<void>(`${BASE_URL}/users/${id}`, {
      method: 'DELETE',
    })
  },
}
