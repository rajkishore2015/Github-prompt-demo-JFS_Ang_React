import { memo, useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import './App.css'
import type { User, UserCreate, UserUpdate } from './types'
import { userService } from './services/userService'

type Status = 'idle' | 'loading' | 'error'

const UserRow = memo(function UserRow({
  user,
  onEdit,
  onDelete,
}: {
  user: User
  onEdit: (user: User) => void
  onDelete: (id: number) => void
}) {
  return (
    <tr>
      <td>{user.id}</td>
      <td>{user.name}</td>
      <td>{user.email}</td>
      <td>{user.age}</td>
      <td className="table-actions">
        <button className="secondary" type="button" onClick={() => onEdit(user)}>
          Edit
        </button>
        <button className="danger" type="button" onClick={() => onDelete(user.id)}>
          Delete
        </button>
      </td>
    </tr>
  )
})

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [createForm, setCreateForm] = useState<UserCreate>({ name: '', email: '', age: 0 })
  const [updateForm, setUpdateForm] = useState<UserUpdate>({ name: '', email: '', age: 0 })

  const isLoading = status === 'loading'

  const resetUpdate = useCallback(() => {
    setEditingId(null)
    setUpdateForm({ name: '', email: '', age: 0 })
  }, [])

  const loadUsers = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      const data = await userService.list()
      setUsers(data)
      setStatus('idle')
    } catch (err) {
      setStatus('error')
      setError(`Failed to load users: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const handleCreateChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target
      setCreateForm((prev) => ({
        ...prev,
        [name]: name === 'age' ? Number(value) : value,
      }))
    },
    []
  )

  const handleUpdateChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target
      setUpdateForm((prev) => ({
        ...prev,
        [name]: name === 'age' ? Number(value) : value,
      }))
    },
    []
  )

  const createUser = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!createForm.name || !createForm.email || createForm.age < 0) {
        setError('Please provide valid user details.')
        return
      }
      setStatus('loading')
      setError(null)
      try {
        await userService.create(createForm)
        setCreateForm({ name: '', email: '', age: 0 })
        await loadUsers()
      } catch (err) {
        setStatus('error')
        setError(`Failed to create user: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    },
    [createForm, loadUsers]
  )

  const startEdit = useCallback((user: User) => {
    setEditingId(user.id)
    setUpdateForm({ name: user.name, email: user.email, age: user.age })
  }, [])

  const updateUser = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (editingId === null) {
        return
      }
      if (!updateForm.name || !updateForm.email || updateForm.age < 0) {
        setError('Please provide valid user details.')
        return
      }
      setStatus('loading')
      setError(null)
      try {
        await userService.update(editingId, updateForm)
        resetUpdate()
        await loadUsers()
      } catch (err) {
        setStatus('error')
        setError(`Failed to update user: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    },
    [editingId, loadUsers, resetUpdate, updateForm]
  )

  const deleteUser = useCallback(
    async (id: number) => {
      setStatus('loading')
      setError(null)
      try {
        await userService.remove(id)
        await loadUsers()
      } catch (err) {
        setStatus('error')
        setError(`Failed to delete user: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    },
    [loadUsers]
  )

  const sortedUsers = useMemo(() => [...users].sort((a, b) => a.id - b.id), [users])

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>UserApp</h1>
          <p className="subtitle">Manage users with fast CRUD operations.</p>
        </div>
        <button className="secondary" type="button" onClick={loadUsers} disabled={isLoading}>
          Refresh
        </button>
      </header>

      <section className="card">
        <h2>Create user</h2>
        <form className="form-grid" onSubmit={createUser}>
          <label className="field" htmlFor="create-name">
            <span>Create Name</span>
            <input
              id="create-name"
              aria-label="Create Name"
              name="name"
              value={createForm.name}
              onChange={handleCreateChange}
            />
          </label>
          <label className="field" htmlFor="create-email">
            <span>Create Email</span>
            <input
              id="create-email"
              aria-label="Create Email"
              name="email"
              value={createForm.email}
              onChange={handleCreateChange}
            />
          </label>
          <label className="field" htmlFor="create-age">
            <span>Create Age</span>
            <input
              id="create-age"
              aria-label="Create Age"
              name="age"
              type="number"
              min="0"
              value={createForm.age}
              onChange={handleCreateChange}
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={isLoading}>
              Create
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Users</h2>
        {error && <div className="status">{error}</div>}
        {isLoading && <div className="status">Loading...</div>}
        {sortedUsers.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map((user) => (
                <UserRow key={user.id} user={user} onEdit={startEdit} onDelete={deleteUser} />
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No users yet.</p>
        )}
      </section>

      {editingId !== null && (
        <section className="card">
          <h2>Update user #{editingId}</h2>
          <form className="form-grid" onSubmit={updateUser}>
            <label className="field" htmlFor="update-name">
              <span>Update Name</span>
              <input
                id="update-name"
                aria-label="Update Name"
                name="name"
                value={updateForm.name}
                onChange={handleUpdateChange}
              />
            </label>
            <label className="field" htmlFor="update-email">
              <span>Update Email</span>
              <input
                id="update-email"
                aria-label="Update Email"
                name="email"
                value={updateForm.email}
                onChange={handleUpdateChange}
              />
            </label>
            <label className="field" htmlFor="update-age">
              <span>Update Age</span>
              <input
                id="update-age"
                aria-label="Update Age"
                name="age"
                type="number"
                min="0"
                value={updateForm.age}
                onChange={handleUpdateChange}
              />
            </label>
            <div className="actions">
              <button type="submit" disabled={isLoading}>
                Save
              </button>
              <button className="secondary" type="button" onClick={resetUpdate}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}

export default App
