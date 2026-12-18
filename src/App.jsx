
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Wallet,
  Users,
  ReceiptText,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
} from 'lucide-react'

const API_URL = 'http://localhost:5000/api/expenses'
const PEOPLE_URL = 'http://localhost:5000/api/people'

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)

export default function App() {
  const [people, setPeople] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [personName, setPersonName] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')

  // Load people and expenses from MongoDB
  useEffect(() => {
    async function loadData() {
      try {
        const [peopleResponse, expensesResponse] = await Promise.all([
          fetch(PEOPLE_URL),
          fetch(API_URL),
        ])

        const peopleResult = await peopleResponse.json()
        const expensesResult = await expensesResponse.json()

        if (!peopleResponse.ok || !peopleResult.success) {
          throw new Error(peopleResult.message || 'Failed to load people')
        }

        if (!expensesResponse.ok || !expensesResult.success) {
          throw new Error(expensesResult.message || 'Failed to load expenses')
        }

        setPeople(peopleResult.data)
        setExpenses(expensesResult.data)
      } catch (error) {
        setNotice(`Server connection error: ${error.message}`)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Keep paidBy valid when group members change
  useEffect(() => {
    if (!people.some((person) => person.name === paidBy)) {
      setPaidBy(people[0]?.name || '')
    }
  }, [people, paidBy])

  // Calculate total expenses
  const total = useMemo(
    () => expenses.reduce((sum, item) => sum + Number(item.amount), 0),
    [expenses]
  )

  const share = people.length ? total / people.length : 0

  // Calculate group balances
  const balances = useMemo(
    () =>
      people.map((person) => {
        const paid = expenses
          .filter((item) => item.paidBy === person.name)
          .reduce((sum, item) => sum + Number(item.amount), 0)

        return {
          person: person.name,
          paid,
          balance: paid - share,
        }
      }),
    [people, expenses, share]
  )

  // Add a person through the API
  async function addPerson(event) {
    event.preventDefault()

    const cleanName = personName.trim()

    if (!cleanName) {
      return setNotice('Please enter a name.')
    }

    if (people.length >= 6) {
      return setNotice('You can add up to 6 people.')
    }

    try {
      const response = await fetch(PEOPLE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: cleanName }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not add person')
      }

      setPeople((previous) => [...previous, result.data])
      setPersonName('')
      setNotice('Person added successfully!')
    } catch (error) {
      setNotice(error.message)
    }
  }

  // Remove a person through the API
  async function removePerson(id, name) {
    if (people.length <= 2) {
      return setNotice('A group needs at least 2 people.')
    }

    if (!window.confirm(`Remove ${name}? Their expenses will also be deleted.`)) {
      return
    }

    try {
      const response = await fetch(`${PEOPLE_URL}/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not remove person')
      }

      setPeople((previous) => previous.filter((person) => person._id !== id))

      // The backend also deletes this person's expenses
      setExpenses((previous) =>
        previous.filter((item) => item.paidBy !== name)
      )

      if (editingId) {
        const editedExpense = expenses.find((item) => item._id === editingId)

        if (editedExpense?.paidBy === name) {
          setEditingId(null)
          setDescription('')
          setAmount('')
        }
      }

      setNotice('Person and their expenses deleted successfully!')
    } catch (error) {
      setNotice(error.message)
    }
  }

  // Add a new expense
  async function addExpense(event) {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (!description.trim()) {
      return setNotice('Please add an expense description.')
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return setNotice('Enter an amount greater than zero.')
    }

    if (!paidBy) {
      return setNotice('Please add people to the group first.')
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: description.trim(),
          description: description.trim(),
          amount: numericAmount,
          category: 'Other',
          paidBy,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not add expense')
      }

      setExpenses((previous) => [result.data, ...previous])
      setDescription('')
      setAmount('')
      setNotice('Expense added successfully!')
    } catch (error) {
      setNotice(error.message)
    }
  }

  // Update an existing expense
  async function updateExpense(event) {
    event.preventDefault()

    if (!editingId) {
      return setNotice('Please select an expense to edit.')
    }

    const numericAmount = Number(amount)

    if (!description.trim()) {
      return setNotice('Please add an expense description.')
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return setNotice('Enter an amount greater than zero.')
    }

    if (!paidBy) {
      return setNotice('Please select who paid.')
    }

    try {
      const response = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: description.trim(),
          description: description.trim(),
          amount: numericAmount,
          category: 'Other',
          paidBy,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not update expense')
      }

      setExpenses((previous) =>
        previous.map((item) =>
          item._id === editingId ? result.data : item
        )
      )

      setEditingId(null)
      setDescription('')
      setAmount('')
      setNotice('Expense updated successfully!')
    } catch (error) {
      setNotice(error.message)
    }
  }

  // Delete an expense
  async function deleteExpense(id) {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not delete expense')
      }

      setExpenses((previous) =>
        previous.filter((item) => item._id !== id)
      )

      if (editingId === id) {
        setEditingId(null)
        setDescription('')
        setAmount('')
      }

      setNotice('Expense deleted successfully!')
    } catch (error) {
      setNotice(error.message)
    }
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null)
    setDescription('')
    setAmount('')
    setNotice('')
  }

  const positiveCount = balances.filter(
    (item) => item.balance > 0.005
  ).length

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
          <span className="live-dot" /> Your group expense tracker
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <Sparkles size={14} /> LESS MATH, MORE MEMORIES
        </div>

        <h1>
          Good times are better
          <br />
          <span>when they're shared.</span>
        </h1>

        <p>
          Keep track of group expenses and see who owes what.
          No awkward calculations required.
        </p>
      </section>

      {notice && (
        <p className="notice" role="alert">
          {notice}
        </p>
      )}

      <section className="summary-grid" aria-label="Expense summary">
        <article className="summary-card total-card">
          <div className="summary-icon">
            <Wallet size={19} />
          </div>
          <span className="summary-label">Total spent</span>
          <strong>{money(total)}</strong>
          <small>Across all group expenses</small>
        </article>

        <article className="summary-card">
          <div className="summary-icon purple">
            <Users size={19} />
          </div>
          <span className="summary-label">People in group</span>
          <strong>
            {people.length}
            <small className="unit"> / 6</small>
          </strong>
          <small>Sharing this total</small>
        </article>

        <article className="summary-card">
          <div className="summary-icon peach">
            <ReceiptText size={19} />
          </div>
          <span className="summary-label">Equal share</span>
          <strong>{money(share)}</strong>
          <small>Per person</small>
        </article>
      </section>

      <div className="content-grid">
        <div className="left-column">
          <section className="panel group-panel">
            <div className="panel-heading">
              <div>
                <span className="step">01</span>
                <h2>Your group</h2>
              </div>
              <span className="counter">{people.length} of 6 people</span>
            </div>

            <p className="panel-subtitle">
              Who's splitting the bill? Add 2–6 people.
            </p>

            {loading ? (
              <p>Loading people...</p>
            ) : (
              <div className="people-list">
                {people.map((person, index) => (
                  <div className="person-chip" key={person._id}>
                    <span className={`avatar avatar-${index % 5}`}>
                      {person.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span>{person.name}</span>
                    <button
                      className="icon-button remove-person"
                      type="button"
                      onClick={() => removePerson(person._id, person.name)}
                      aria-label={`Remove ${person.name}`}
                      title="Remove person"
                    >
                      <span>×</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form className="inline-form" onSubmit={addPerson}>
              <input
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Add a person's name"
                aria-label="Person's name"
                maxLength={24}
                disabled={loading}
              />
              <button
                className="secondary-button"
                type="submit"
                disabled={loading || people.length >= 6}
              >
                <Plus size={16} /> Add
              </button>
            </form>
          </section>

          <section className="panel expense-panel">
            <div className="panel-heading">
              <div>
                <span className="step">02</span>
                <h2>{editingId ? 'Edit expense' : 'Add an expense'}</h2>
              </div>
            </div>

            <p className="panel-subtitle">
              Log a payment made by someone in your group.
            </p>

            <form
              className="expense-form"
              onSubmit={editingId ? updateExpense : addExpense}
            >
              <label>
                Description
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Dinner, groceries..."
                  maxLength={60}
                />
              </label>

              <div className="form-row">
                <label>
                  Amount (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </label>

                <label>
                  Paid by
                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    disabled={!people.length || loading}
                  >
                    {people.map((person) => (
                      <option key={person._id} value={person.name}>
                        {person.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                className="primary-button"
                type="submit"
                disabled={loading || !people.length}
              >
                <Plus size={17} />
                {editingId ? 'Update expense' : 'Add expense'}
              </button>

              {editingId && (
                <button
                  className="secondary-button"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel edit
                </button>
              )}
            </form>
          </section>
        </div>

        <div className="right-column">
          <section className="panel expenses-panel">
            <div className="panel-heading">
              <div>
                <span className="step">03</span>
                <h2>Recent expenses</h2>
              </div>
              <span className="counter">{expenses.length} items</span>
            </div>

            {loading ? (
              <p>Loading expenses...</p>
            ) : expenses.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">
                  <ReceiptText size={24} />
                </span>
                <strong>No expenses yet</strong>
                <p>Add your first shared expense to get started.</p>
              </div>
            ) : (
              <div className="expense-list">
                {expenses.map((item) => (
                  <div className="expense-item" key={item._id}>
                    <div className="expense-symbol">
                      <ReceiptText size={18} />
                    </div>

                    <div className="expense-info">
                      <strong>{item.description || item.title}</strong>
                      <span>Paid by {item.paidBy}</span>
                    </div>

                    <strong className="expense-amount">
                      {money(Number(item.amount))}
                    </strong>

                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => {
                        setEditingId(item._id)
                        setDescription(item.description || item.title || '')
                        setAmount(String(item.amount))
                        setPaidBy(item.paidBy)
                        setNotice('')
                      }}
                      title="Edit expense"
                      aria-label={`Edit ${item.description || item.title}`}
                    >
                      Edit
                    </button>

                    <button
                      className="icon-button delete-button"
                      type="button"
                      onClick={() => deleteExpense(item._id)}
                      title="Delete expense"
                      aria-label={`Delete ${item.description || item.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel balance-panel">
            <div className="panel-heading">
              <div>
                <span className="step">04</span>
                <h2>Balances</h2>
              </div>
              <span className="balance-tag">Paid − share</span>
            </div>

            <p className="panel-subtitle">
              A quick view of where everyone stands.
            </p>

            <div className="balance-list">
              {balances.map(({ person, paid, balance }, index) => (
                <div className="balance-item" key={person}>
                  <div className={`avatar avatar-${index % 5}`}>
                    {person.slice(0, 1).toUpperCase()}
                  </div>

                  <div className="balance-person">
                    <strong>{person}</strong>
                    <span>Paid {money(paid)}</span>
                  </div>

                  <div
                    className={`balance-value ${
                      balance > 0.005
                        ? 'positive'
                        : balance < -0.005
                          ? 'negative'
                          : ''
                    }`}
                  >
                    {balance > 0.005 ? (
                      <ArrowUpRight size={15} />
                    ) : balance < -0.005 ? (
                      <ArrowDownLeft size={15} />
                    ) : null}

                    <strong>
                      {balance > 0.005 ? '+' : ''}
                      {money(balance)}
                    </strong>

                    <span>
                      {balance > 0.005
                        ? 'Gets back'
                        : balance < -0.005
                          ? 'Owes'
                          : 'Settled'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="balance-footnote">
              <TrendingUp size={15} />
              {positiveCount === 0
                ? 'Everyone is settled up.'
                : 'Positive balances are owed back to that person.'}
            </div>
          </section>
        </div>
      </div>

      <footer>
        <span className="footer-brand">SplitEasy</span>
        {' '}Made for friends, flatmates & every shared plan.
      </footer>
    </main>
  )
}
