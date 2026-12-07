import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Wallet, Users, ReceiptText, TrendingUp, ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react'

const starterPeople = ['Aman', 'Riya', 'Karan']
const starterExpenses = [
  { id: 1, description: 'Dinner', amount: 900, paidBy: 'Aman' },
  { id: 2, description: 'Snacks', amount: 300, paidBy: 'Riya' },
]

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2,
}).format(value)

export default function App() {
  const [people, setPeople] = useState(() => {
    try { return JSON.parse(localStorage.getItem('spliteasy-people')) || starterPeople }
    catch { return starterPeople }
  })
  const [expenses, setExpenses] = useState(() => {
    try { return JSON.parse(localStorage.getItem('spliteasy-expenses')) ?? starterExpenses }
    catch { return starterExpenses }
  })
  const [personName, setPersonName] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState(people[0] || '')
  const [notice, setNotice] = useState('')

  useEffect(() => localStorage.setItem('spliteasy-people', JSON.stringify(people)), [people])
  useEffect(() => localStorage.setItem('spliteasy-expenses', JSON.stringify(expenses)), [expenses])
  useEffect(() => {
    if (!people.includes(paidBy)) setPaidBy(people[0] || '')
  }, [people, paidBy])

  const total = useMemo(() => expenses.reduce((sum, item) => sum + Number(item.amount), 0), [expenses])
  const share = people.length ? total / people.length : 0
  const balances = useMemo(() => people.map((person) => {
    const paid = expenses.filter((item) => item.paidBy === person)
      .reduce((sum, item) => sum + Number(item.amount), 0)
    return { person, paid, balance: paid - share }
  }), [people, expenses, share])

  function addPerson(event) {
    event.preventDefault()
    const cleanName = personName.trim()
    if (!cleanName) return
    if (people.length >= 6) return setNotice('You can add up to 6 people.')
    if (people.some((name) => name.toLowerCase() === cleanName.toLowerCase())) return setNotice('That person is already in the group.')
    setPeople([...people, cleanName])
    setPersonName('')
    setNotice('')
  }

  function removePerson(name) {
    if (people.length <= 2) return setNotice('A group needs at least 2 people.')
    if (expenses.some((item) => item.paidBy === name)) return setNotice(`Delete ${name}'s expenses before removing them from the group.`)
    setPeople(people.filter((person) => person !== name))
    setNotice('')
  }

  function addExpense(event) {
    event.preventDefault()
    const numericAmount = Number(amount)
    if (!description.trim()) return setNotice('Please add an expense description.')
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return setNotice('Enter an amount greater than zero.')
    if (!paidBy) return setNotice('Please add at least two people first.')
    setExpenses([{ id: Date.now(), description: description.trim(), amount: numericAmount, paidBy }, ...expenses])
    setDescription('')
    setAmount('')
    setNotice('')
  }

  function deleteExpense(id) {
    setExpenses(expenses.filter((item) => item.id !== id))
  }

  const positiveCount = balances.filter((item) => item.balance > 0.005).length

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="SplitEasy home">
          <span className="brand-mark"><Wallet size={21} /></span>
          <span>Split<span>Easy</span></span>
        </a>
        <div className="top-note"><span className="live-dot" /> Your group expense tracker</div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Sparkles size={14} /> LESS MATH, MORE MEMORIES</div>
        <h1>Good times are better<br /><span>when they're shared.</span></h1>
        <p>Keep track of group expenses and see who owes what. No awkward calculations required.</p>
      </section>

      <section className="summary-grid" aria-label="Expense summary">
        <article className="summary-card total-card">
          <div className="summary-icon"><Wallet size={19} /></div>
          <span className="summary-label">Total spent</span>
          <strong>{money(total)}</strong>
          <small>Across all group expenses</small>
        </article>
        <article className="summary-card">
          <div className="summary-icon purple"><Users size={19} /></div>
          <span className="summary-label">People in group</span>
          <strong>{people.length}<small className="unit"> / 6</small></strong>
          <small>Sharing this total</small>
        </article>
        <article className="summary-card">
          <div className="summary-icon peach"><ReceiptText size={19} /></div>
          <span className="summary-label">Equal share</span>
          <strong>{money(share)}</strong>
          <small>Per person</small>
        </article>
      </section>

      <div className="content-grid">
        <div className="left-column">
          <section className="panel group-panel">
            <div className="panel-heading">
              <div><span className="step">01</span><h2>Your group</h2></div>
              <span className="counter">{people.length} of 6 people</span>
            </div>
            <p className="panel-subtitle">Who's splitting the bill? Add 2–6 people.</p>
            <div className="people-list">
              {people.map((person, index) => (
                <div className="person-chip" key={person}>
                  <span className={`avatar avatar-${index % 5}`}>{person.slice(0, 1).toUpperCase()}</span>
                  <span>{person}</span>
                  <button className="icon-button remove-person" onClick={() => removePerson(person)} aria-label={`Remove ${person}`} title="Remove person"><span>×</span></button>
                </div>
              ))}
            </div>
            <form className="inline-form" onSubmit={addPerson}>
              <input value={personName} onChange={(e) => setPersonName(e.target.value)} placeholder="Add a person's name" aria-label="Person's name" maxLength={24} />
              <button className="secondary-button" type="submit" disabled={people.length >= 6}><Plus size={16} /> Add</button>
            </form>
          </section>

          <section className="panel expense-panel">
            <div className="panel-heading">
              <div><span className="step">02</span><h2>Add an expense</h2></div>
            </div>
            <p className="panel-subtitle">Log a payment made by someone in your group.</p>
            <form className="expense-form" onSubmit={addExpense}>
              <label>Description
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Dinner, groceries..." maxLength={60} />
              </label>
              <div className="form-row">
                <label>Amount (₹)
                  <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </label>
                <label>Paid by
                  <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} disabled={!people.length}>
                    {people.map((person) => <option key={person} value={person}>{person}</option>)}
                  </select>
                </label>
              </div>
              <button className="primary-button" type="submit"><Plus size={17} /> Add expense</button>
              {notice && <p className="notice" role="alert">{notice}</p>}
            </form>
          </section>
        </div>

        <div className="right-column">
          <section className="panel expenses-panel">
            <div className="panel-heading">
              <div><span className="step">03</span><h2>Recent expenses</h2></div>
              <span className="counter">{expenses.length} items</span>
            </div>
            {expenses.length === 0 ? (
              <div className="empty-state"><span className="empty-icon"><ReceiptText size={24} /></span><strong>No expenses yet</strong><p>Add your first shared expense to get started.</p></div>
            ) : (
              <div className="expense-list">
                {expenses.map((item) => (
                  <div className="expense-item" key={item.id}>
                    <div className="expense-symbol"><ReceiptText size={18} /></div>
                    <div className="expense-info"><strong>{item.description}</strong><span>Paid by {item.paidBy}</span></div>
                    <strong className="expense-amount">{money(Number(item.amount))}</strong>
                    <button className="icon-button delete-button" onClick={() => deleteExpense(item.id)} aria-label={`Delete ${item.description}`} title="Delete expense"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel balance-panel">
            <div className="panel-heading">
              <div><span className="step">04</span><h2>Balances</h2></div>
              <span className="balance-tag">Paid − share</span>
            </div>
            <p className="panel-subtitle">A quick view of where everyone stands.</p>
            <div className="balance-list">
              {balances.map(({ person, paid, balance }, index) => (
                <div className="balance-item" key={person}>
                  <div className={`avatar avatar-${index % 5}`}>{person.slice(0, 1).toUpperCase()}</div>
                  <div className="balance-person"><strong>{person}</strong><span>Paid {money(paid)}</span></div>
                  <div className={`balance-value ${balance > 0.005 ? 'positive' : balance < -0.005 ? 'negative' : ''}`}>
                    {balance > 0.005 ? <ArrowUpRight size={15} /> : balance < -0.005 ? <ArrowDownLeft size={15} /> : null}
                    <strong>{balance > 0.005 ? '+' : ''}{money(balance)}</strong>
                    <span>{balance > 0.005 ? 'Gets back' : balance < -0.005 ? 'Owes' : 'Settled'}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="balance-footnote"><TrendingUp size={15} /> {positiveCount === 0 ? 'Everyone is settled up.' : 'Positive balances are owed back to that person.'}</div>
          </section>
        </div>
      </div>
      <footer><span className="footer-brand">SplitEasy</span> Made for friends, flatmates & every shared plan.</footer>
    </main>
  )
}