import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { userService } from './services/userService'

vi.mock('./services/userService', () => ({
  userService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(userService.list).mockResolvedValue([])
  })

  it('renders header', async () => {
    render(<App />)
    expect(await screen.findByText('UserApp')).toBeInTheDocument()
  })

  it('loads users on mount', async () => {
    vi.mocked(userService.list).mockResolvedValue([
      { id: 1, name: 'A', email: 'a@b.com', age: 2 },
    ])
    render(<App />)
    expect(await screen.findByText('A')).toBeInTheDocument()
  })

  it('creates a user', async () => {
    vi.mocked(userService.create).mockResolvedValue({ id: 2, name: 'B', email: 'b@c.com', age: 3 })
    render(<App />)

    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Create Name'), 'B')
    await user.type(screen.getByLabelText('Create Email'), 'b@c.com')
    await user.clear(screen.getByLabelText('Create Age'))
    await user.type(screen.getByLabelText('Create Age'), '3')
    const form = screen.getByRole('button', { name: 'Create' }).closest('form')
    fireEvent.submit(form!)

    await waitFor(() => expect(userService.create).toHaveBeenCalled())
  })

  it('shows validation error on invalid create', async () => {
    render(<App />)
    const user = userEvent.setup()
    await user.clear(screen.getByLabelText('Create Name'))
    await user.clear(screen.getByLabelText('Create Email'))
    await user.clear(screen.getByLabelText('Create Age'))
    await user.type(screen.getByLabelText('Create Age'), '-1')
    const form = screen.getByRole('button', { name: 'Create' }).closest('form')
    fireEvent.submit(form!)
    expect(await screen.findByText(/Please provide valid user details/i)).toBeInTheDocument()
  })

  it('edits a user', async () => {
    vi.mocked(userService.list).mockResolvedValue([
      { id: 3, name: 'C', email: 'c@c.com', age: 4 },
    ])
    vi.mocked(userService.update).mockResolvedValue({ id: 3, name: 'C2', email: 'c2@c.com', age: 5 })

    render(<App />)
    await screen.findByText('C')
    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])
    fireEvent.change(screen.getByLabelText('Update Name'), { target: { value: 'C2' } })
    fireEvent.change(screen.getByLabelText('Update Email'), { target: { value: 'c2@c.com' } })
    fireEvent.change(screen.getByLabelText('Update Age'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(userService.update).toHaveBeenCalled())
  })

  it('deletes a user', async () => {
    vi.mocked(userService.list).mockResolvedValue([
      { id: 4, name: 'D', email: 'd@d.com', age: 5 },
    ])
    vi.mocked(userService.remove).mockResolvedValue()

    render(<App />)
    await screen.findByText('D')
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    await waitFor(() => expect(userService.remove).toHaveBeenCalledWith(4))
  })

  it('handles API errors', async () => {
    vi.mocked(userService.list).mockRejectedValue(new Error('boom'))
    render(<App />)
    expect(await screen.findByText(/Failed to load users/i)).toBeInTheDocument()
  })
})
