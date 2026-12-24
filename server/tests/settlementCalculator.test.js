
const test = require("node:test");
const assert = require("node:assert/strict");

const calculateSettlements = require(
  "../utils/settlementCalculator"
);

// Test 1: Three members
test("Three members should settle correctly", () => {
  const members = ["Aman", "Riya", "Karan"];

  const expenses = [
    { amount: 900, paidBy: "Aman" },
    { amount: 300, paidBy: "Riya" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepEqual(result, [
    { from: "Karan", to: "Aman", amount: 400 },
    { from: "Riya", to: "Aman", amount: 100 },
  ]);
});

// Test 2: Four members
test("Four members should settle in three payments", () => {
  const members = ["A", "B", "C", "D"];

  const expenses = [
    { amount: 1000, paidBy: "A" },
    { amount: 600, paidBy: "B" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.length, 3);

  const totalPaid = result.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  assert.equal(totalPaid, 800);
});

// Test 3: Everyone paid equally
test("Equal payments should require no settlement", () => {
  const members = ["Aman", "Riya", "Karan"];

  const expenses = [
    { amount: 300, paidBy: "Aman" },
    { amount: 300, paidBy: "Riya" },
    { amount: 300, paidBy: "Karan" },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepEqual(result, []);
});

// Test 4: No expenses
test("No expenses should return an empty array", () => {
  const members = ["Aman", "Riya", "Karan"];

  const result = calculateSettlements(members, []);

  assert.deepEqual(result, []);
});
