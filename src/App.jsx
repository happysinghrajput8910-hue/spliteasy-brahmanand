
import { useEffect, useState } from 'react'
import {
  Wallet,
  Sparkles,
  LogIn,
  UserPlus,
  LogOut,
  Plus,
  Users,
  ArrowRight,
  Trash2,
} from 'lucide-react'

const AUTH_URL = 'http://localhost:5000/api/auth'
const GROUP_URL = 'http://localhost:5000/api/groups'
const EXPENSE_URL = 'http://localhost:5000/api/expenses'

export default function App() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('spliteasy-user')
      const savedToken = localStorage.getItem('spliteasy-token')
      return savedUser && savedToken ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const [groups, setGroups] = useState([])
  const [selectedGroup, setSelectedGroup] = useState(null)

  // Expense states
  const [expenses, setExpenses] = useState([])
  const [expenseDescription, setExpenseDescription] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] = useState('Food')
  const [expensePaidBy, setExpensePaidBy] = useState('')
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [expensesLoading, setExpensesLoading] = useState(false)

  // Settlement states
  const [settlements, setSettlements] = useState([])
  const [settlementsLoading, setSettlementsLoading] = useState(false)
  const [settlementError, setSettlementError] = useState('')
  const [settlementsLoaded, setSettlementsLoaded] = useState(false)

  // Group states
  const [groupName, setGroupName] = useState('')
  const [members, setMembers] = useState('')

  const [loading, setLoading] = useState(false)
  const [groupsLoading, setGroupsLoading] = useState(false)
  const [notice, setNotice] = useState('')

  // Logout
  function logout() {
    localStorage.removeItem('spliteasy-token')
    localStorage.removeItem('spliteasy-user')

    setUser(null)
    setGroups([])
    setSelectedGroup(null)
    setExpenses([])
    setPassword('')
    setNotice('You have logged out successfully.')
  }

  // Load groups after login
  useEffect(() => {
    if (!user) return

    async function loadGroups() {
      setGroupsLoading(true)

      try {
        const token = localStorage.getItem('spliteasy-token')

        const response = await fetch(GROUP_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (response.status === 401) {
          logout()
          setNotice('Your session has expired. Please login again.')
          return
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Could not load groups.')
        }

        setGroups(result.groups)
      } catch (error) {
        setNotice(error.message)
      } finally {
        setGroupsLoading(false)
      }
    }

    loadGroups()
  }, [user])

  // Load expenses for selected group
  useEffect(() => {
    if (!selectedGroup) {
      setExpenses([])
      setSettlements([])
      setSettlementsLoaded(false)
      setSettlementError('')
      return
    }

    setSettlements([])
    setSettlementsLoaded(false)
    setSettlementError('')

    async function loadExpenses() {
      setExpensesLoading(true)

      try {
        const token = localStorage.getItem('spliteasy-token')

        const response = await fetch(
          `${EXPENSE_URL}?groupId=${selectedGroup._id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const result = await response.json()

        if (response.status === 401) {
          logout()
          setNotice('Your session has expired. Please login again.')
          return
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Could not load expenses.')
        }

        setExpenses(result.data)
      } catch (error) {
        setNotice(error.message)
      } finally {
        setExpensesLoading(false)
      }
    }

    loadExpenses()
  }, [selectedGroup])

  // Login and registration
  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')

    if (mode === 'register' && !name.trim()) {
      return setNotice('Please enter your name.')
    }

    if (!email.trim() || !password) {
      return setNotice('Please enter your email and password.')
    }

    if (mode === 'register' && password.length < 6) {
      return setNotice('Password must contain at least 6 characters.')
    }

    try {
      setLoading(true)

      const response = await fetch(
        `${AUTH_URL}/${mode === 'register' ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...(mode === 'register' && { name: name.trim() }),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Something went wrong.')
      }

      if (mode === 'register') {
        setMode('login')
        setName('')
        setPassword('')
        setNotice('Registration successful! Please login now.')
      } else {
        localStorage.setItem('spliteasy-token', result.token)
        localStorage.setItem('spliteasy-user', JSON.stringify(result.user))

        setUser(result.user)
        setPassword('')
        setNotice('Login successful!')
      }
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Create a group
  async function createGroup(event) {
    event.preventDefault()
    setNotice('')

    const memberNames = members
      .split(',')
      .map((member) => member.trim())
      .filter(Boolean)

    if (!groupName.trim()) {
      return setNotice('Please enter a group name.')
    }

    if (memberNames.length < 2 || memberNames.length > 6) {
      return setNotice('Please enter between 2 and 6 member names.')
    }

    if (
      new Set(memberNames.map((item) => item.toLowerCase())).size !==
      memberNames.length
    ) {
      return setNotice('Please remove duplicate member names.')
    }

    try {
      setLoading(true)

      const token = localStorage.getItem('spliteasy-token')

      const response = await fetch(GROUP_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: groupName.trim(),
          members: memberNames,
        }),
      })

      const result = await response.json()

      if (response.status === 401) {
        logout()
        setNotice('Your session has expired. Please login again.')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not create group.')
      }

      setGroups((previous) => [result.group, ...previous])
      setGroupName('')
      setMembers('')
      setNotice('Group created successfully!')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Add a new expense
  async function addExpense(event) {
    event.preventDefault()
    setNotice('')

    if (!expenseDescription.trim()) {
      return setNotice('Please enter an expense description.')
    }

    if (
      !expenseAmount ||
      !Number.isFinite(Number(expenseAmount)) ||
      Number(expenseAmount) <= 0
    ) {
      return setNotice('Please enter an amount greater than 0.')
    }

    if (!expensePaidBy) {
      return setNotice('Please select who paid.')
    }

    try {
      setLoading(true)

      const token = localStorage.getItem('spliteasy-token')

      const response = await fetch(EXPENSE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description: expenseDescription.trim(),
          amount: Number(expenseAmount),
          category: expenseCategory,
          paidBy: expensePaidBy,
          date: expenseDate,
          groupId: selectedGroup._id,
        }),
      })

      const result = await response.json()

      if (response.status === 401) {
        logout()
        setNotice('Your session has expired. Please login again.')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not add expense.')
      }

      setExpenses((previous) => [result.data, ...previous])
      setSettlementsLoaded(false)
      setSettlements([])

      setExpenseDescription('')
      setExpenseAmount('')
      setExpenseCategory('Food')
      setExpensePaidBy('')
      setExpenseDate(new Date().toISOString().split('T')[0])

      setNotice('Expense added successfully!')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Delete an expense
  async function deleteExpense(expenseId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this expense?'
    )

    if (!confirmed) return

    try {
      setLoading(true)
      setNotice('')

      const token = localStorage.getItem('spliteasy-token')

      const response = await fetch(`${EXPENSE_URL}/${expenseId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()

      if (response.status === 401) {
        logout()
        setNotice('Your session has expired. Please login again.')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not delete expense.')
      }

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      )
      setSettlementsLoaded(false)
      setSettlements([])

      setNotice('Expense deleted successfully!')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }


  // Calculate settlements for the selected group
  async function loadSettlements() {
    if (!selectedGroup) return

    try {
      setSettlementsLoading(true)
      setSettlementError('')
      setSettlementsLoaded(false)

      const token = localStorage.getItem('spliteasy-token')
      const response = await fetch(
        `${GROUP_URL}/${selectedGroup._id}/settlements`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const result = await response.json()

      if (response.status === 401) {
        logout()
        setNotice('Your session has expired. Please login again.')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not calculate settlements.')
      }

      setSettlements(Array.isArray(result.settlements) ? result.settlements : [])
      setSettlementsLoaded(true)
    } catch (error) {
      setSettlementError(error.message || 'Could not calculate settlements.')
    } finally {
      setSettlementsLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="SplitEasy home">
          <span className="brand-mark">
            <Wallet size={21} />
          </span>
          <span>
            Split<span>Easy</span>
          </span>
        </a>

        <div className="top-note">
          <span className="live-dot" />
          Your group expense tracker
        </div>
      </header>

      <section className="auth-section">
        <div className="auth-heading">
          <div className="eyebrow">
            <Sparkles size={14} /> LESS MATH, MORE MEMORIES
          </div>

          <h1>
            Good times are better
            <br />
            <span>when they're shared.</span>
          </h1>

          <p>
            Manage your groups, share expenses and keep track
            of who owes what.
          </p>
        </div>

        {notice && (
          <p className="notice" role="alert">
            {notice}
          </p>
        )}

        <section className="panel auth-panel">
          {!user ? (
            <>
              <div className="auth-tabs">
                <button
                  type="button"
                  className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
                  onClick={() => {
                    setMode('login')
                    setNotice('')
                  }}
                >
                  <LogIn size={16} /> Login
                </button>

                <button
                  type="button"
                  className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
                  onClick={() => {
                    setMode('register')
                    setNotice('')
                  }}
                >
                  <UserPlus size={16} /> Register
                </button>
              </div>

              <h2>
                {mode === 'login' ? 'Welcome back!' : 'Create your account'}
              </h2>

              <p className="panel-subtitle">
                {mode === 'login'
                  ? 'Login to continue to your groups.'
                  : 'Join SplitEasy and start sharing expenses.'}
              </p>

              <form className="auth-form" onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <label>
                    Full name
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={60}
                      required
                    />
                  </label>
                )}

                <label>
                  Email address
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Password
                  <input
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </label>

                <button
                  className="primary-button auth-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Login to SplitEasy'
                      : 'Create account'}
                </button>
              </form>

              <p className="auth-switch">
                {mode === 'login'
                  ? "Don't have an account?"
                  : 'Already have an account?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login')
                    setNotice('')
                  }}
                >
                  {mode === 'login' ? 'Register' : 'Login'}
                </button>
              </p>
            </>
          ) : (
            <div className="groups-dashboard">
              <div className="groups-welcome">
                <div>
                  <span className="step">YOUR ACCOUNT</span>
                  <h2>Welcome, {user.name}!</h2>
                  <p className="panel-subtitle">{user.email}</p>
                </div>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={logout}
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>

              {selectedGroup ? (
                <div className="selected-group-section">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setSelectedGroup(null)
                      setNotice('')
                    }}
                  >
                    ← Back to groups
                  </button>

                  <div className="groups-heading">
                    <Users size={20} />
                    <h2>{selectedGroup.name}</h2>
                  </div>

                  <div className="panel">
                    <h3>Group members</h3>

                    {selectedGroup.members.map((member, index) => (
                      <div className="group-card" key={index}>
                        <div className="group-card-icon">
                          <Users size={18} />
                        </div>

                        <div className="group-card-info">
                          <strong>{member}</strong>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="panel" style={{ marginTop: '20px' }}>
                    <h3>Add a new expense</h3>

                    <p className="panel-subtitle">
                      Record an expense for {selectedGroup.name}.
                    </p>

                    <form className="auth-form" onSubmit={addExpense}>
                      <label>
                        Expense description
                        <input
                          type="text"
                          placeholder="e.g. Hotel booking"
                          value={expenseDescription}
                          onChange={(e) =>
                            setExpenseDescription(e.target.value)
                          }
                          required
                        />
                      </label>

                      <label>
                        Amount (₹)
                        <input
                          type="number"
                          placeholder="e.g. 2500"
                          min="0.01"
                          step="0.01"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                          required
                        />
                      </label>

                      <label>
                        Category
                        <select
                          value={expenseCategory}
                          onChange={(e) => setExpenseCategory(e.target.value)}
                        >
                          <option value="Food">Food</option>
                          <option value="Travel">Travel</option>
                          <option value="Accommodation">Accommodation</option>
                          <option value="Shopping">Shopping</option>
                          <option value="Entertainment">Entertainment</option>
                          <option value="Other">Other</option>
                        </select>
                      </label>

                      <label>
                        Paid by
                        <select
                          value={expensePaidBy}
                          onChange={(e) => setExpensePaidBy(e.target.value)}
                          required
                        >
                          <option value="">Select a member</option>
                          {selectedGroup.members.map((member, index) => (
                            <option key={index} value={member}>
                              {member}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Expense date
                        <input
                          type="date"
                          value={expenseDate}
                          onChange={(e) => setExpenseDate(e.target.value)}
                          required
                        />
                      </label>

                      <button
                        className="primary-button auth-submit"
                        type="submit"
                        disabled={loading}
                      >
                        <Plus size={17} />
                        {loading ? 'Adding...' : 'Add expense'}
                      </button>
                    </form>
                  </div>

                  <div className="panel" style={{ marginTop: '20px' }}>
                    <h3>Group expenses</h3>

                    {expensesLoading ? (
                      <p>Loading expenses...</p>
                    ) : expenses.length === 0 ? (
                      <div className="empty-state">
                        <strong>No expenses yet</strong>
                        <p>Add the first expense for this group.</p>
                      </div>
                    ) : (
                      <div className="groups-list">
                        {expenses.map((expense) => (
                          <div className="group-card" key={expense._id}>
                            <div className="group-card-icon">
                              <Wallet size={19} />
                            </div>

                            <div className="group-card-info">
                              <strong>{expense.description}</strong>
                              <span>
                                {expense.category} · Paid by {expense.paidBy}
                              </span>
                              <span>
                                {new Date(expense.date).toLocaleDateString()}
                              </span>
                            </div>

                            <div>
                              <strong>
                                ₹{Number(expense.amount).toLocaleString('en-IN')}
                              </strong>

                              <button
                                type="button"
                                className="secondary-button"
                                onClick={() => deleteExpense(expense._id)}
                                disabled={loading}
                                style={{ marginLeft: '10px' }}
                              >
                                <Trash2 size={15} /> Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="panel" style={{ marginTop: '20px' }}>
                    <h3>Settle Up</h3>
                    <p className="panel-subtitle">
                      Calculate who owes money to whom in {selectedGroup.name}.
                    </p>

                    <button
                      type="button"
                      className="primary-button"
                      onClick={loadSettlements}
                      disabled={settlementsLoading || expensesLoading}
                    >
                      {settlementsLoading ? 'Calculating...' : 'Calculate Settlements'}
                    </button>

                    {settlementError && (
                      <p className="notice" role="alert">
                        {settlementError}
                      </p>
                    )}

                    {settlementsLoaded && (
                      settlements.length === 0 ? (
                        <div className="empty-state">
                          <strong>All Settled!</strong>
                          <p>Everyone has paid their fair share.</p>
                        </div>
                      ) : (
                        <div className="groups-list">
                          {settlements.map((payment, index) => (
                            <div className="group-card" key={`${payment.from}-${payment.to}-${index}`}>
                              <div className="group-card-icon">
                                <Wallet size={19} />
                              </div>
                              <div className="group-card-info">
                                <strong>{payment.from} pays {payment.to}</strong>
                                <span>Pending payment</span>
                              </div>
                              <strong>
                                ₹{Number(payment.amount).toFixed(2)}
                              </strong>
                            </div>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="groups-heading">
                    <Users size={20} />
                    <h2>Your groups</h2>
                    <span className="counter">{groups.length} groups</span>
                  </div>

                  {groupsLoading ? (
                    <p>Loading your groups...</p>
                  ) : groups.length === 0 ? (
                    <div className="empty-state">
                      <span className="empty-icon">
                        <Users size={24} />
                      </span>
                      <strong>No groups yet</strong>
                      <p>Create your first group below.</p>
                    </div>
                  ) : (
                    <div className="groups-list">
                      {groups.map((group) => (
                        <div
                          className="group-card"
                          key={group._id}
                          onClick={() => setSelectedGroup(group)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="group-card-icon">
                            <Users size={20} />
                          </div>

                          <div className="group-card-info">
                            <strong>{group.name}</strong>
                            <span>
                              {group.members.length} members:{' '}
                              {group.members.join(', ')}
                            </span>
                          </div>

                          <ArrowRight size={18} />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="create-group-section">
                    <h2>
                      <Plus size={18} /> Create a new group
                    </h2>

                    <p className="panel-subtitle">
                      Add a group name and 2–6 member names.
                      Separate names with commas.
                    </p>

                    <form className="auth-form" onSubmit={createGroup}>
                      <label>
                        Group name
                        <input
                          type="text"
                          placeholder="e.g. Goa Trip"
                          value={groupName}
                          onChange={(e) => setGroupName(e.target.value)}
                          maxLength={60}
                          required
                        />
                      </label>

                      <label>
                        Member names
                        <textarea
                          className="group-members-input"
                          placeholder="e.g. Bobby, Aman, Riya"
                          value={members}
                          onChange={(e) => setMembers(e.target.value)}
                          required
                        />
                      </label>

                      <button
                        className="primary-button auth-submit"
                        type="submit"
                        disabled={loading}
                      >
                        <Plus size={17} />
                        {loading ? 'Creating...' : 'Create group'}
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </section>

      <footer>
        <span className="footer-brand">SplitEasy</span>
        {' '}Made for friends, flatmates & every shared plan.
      </footer>
    </main>
  )
}
