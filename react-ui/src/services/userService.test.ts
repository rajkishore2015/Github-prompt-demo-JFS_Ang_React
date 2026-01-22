import { describe, expect, it, vi, afterEach } from 'vitest'
import { userService } from './userService'

const mockFetch = vi.fn()

vi.stubGlobal('fetch', mockFetch)

afterEach(() => {
  mockFetch.mockReset()
})

describe('userService', () => {
  it('lists users', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => [{ id: 1, name: 'A', email: 'a@b.com', age: 1 }] })
    const result = await userService.list()
    expect(result[0].id).toBe(1)
  })

  it('creates user', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ id: 2, name: 'B', email: 'b@c.com', age: 2 }) })
    const result = await userService.create({ name: 'B', email: 'b@c.com', age: 2 })
    expect(result.id).toBe(2)
  })

  it('updates user', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ id: 3, name: 'C', email: 'c@c.com', age: 3 }) })
    const result = await userService.update(3, { name: 'C', email: 'c@c.com', age: 3 })
    expect(result.email).toBe('c@c.com')
  })

  it('removes user', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 204, json: async () => ({}) })
    const result = await userService.remove(4)
    expect(result).toBeUndefined()
  })

  it('throws on error', async () => {
    mockFetch.mockResolvedValue({ ok: false, statusText: 'Bad Request', text: async () => 'Bad Request' })
    await expect(userService.list()).rejects.toThrow('Bad Request')
  })
})
