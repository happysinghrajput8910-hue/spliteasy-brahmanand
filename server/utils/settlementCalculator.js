
function calculateSettlements(members, expenses) {
  if (!Array.isArray(members) || members.length === 0) {
    return [];
  }

  if (!Array.isArray(expenses) || expenses.length === 0) {
    return [];
  }

  const paidAmounts = {};

  members.forEach((member) => {
    paidAmounts[member] = 0;
  });

  // Calculate how much each member has paid
  expenses.forEach((expense) => {
    const amount = Number(expense.amount);

    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid expense amount.");
    }

    if (!Object.prototype.hasOwnProperty.call(
      paidAmounts,
      expense.paidBy
    )) {
      throw new Error(
        `Unknown member: ${expense.paidBy}`
      );
    }

    paidAmounts[expense.paidBy] += amount;
  });

  // Calculate total expenses and equal share
  const totalExpenses = Object.values(paidAmounts)
    .reduce((total, amount) => total + amount, 0);

  const share = totalExpenses / members.length;

  // Positive balance = member should receive money
  // Negative balance = member should pay money
  const balances = members.map((member) => ({
    name: member,
    balance: paidAmounts[member] - share,
  }));

  const payments = [];

  // Settle the largest debtor with the largest creditor
  while (true) {
    const creditors = balances
      .filter((person) => person.balance > 0.009)
      .sort((a, b) => b.balance - a.balance);

    const debtors = balances
      .filter((person) => person.balance < -0.009)
      .sort((a, b) => a.balance - b.balance);

    if (creditors.length === 0 || debtors.length === 0) {
      break;
    }

    const creditor = creditors[0];
    const debtor = debtors[0];

    const rawAmount = Math.min(
      creditor.balance,
      Math.abs(debtor.balance)
    );

    // Ignore amounts smaller than one paisa
    if (rawAmount < 0.01) {
      break;
    }

    const amount = Math.round(rawAmount * 100) / 100;

    if (amount < 0.01) {
      break;
    }

    payments.push({
      from: debtor.name,
      to: creditor.name,
      amount,
    });

    creditor.balance -= amount;
    debtor.balance += amount;

    // Remove tiny floating-point rounding differences
    if (Math.abs(creditor.balance) < 0.01) {
      creditor.balance = 0;
    }

    if (Math.abs(debtor.balance) < 0.01) {
      debtor.balance = 0;
    }
  }

  return payments;
}

module.exports = calculateSettlements;
