
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Expense = require("../models/Expense");
const Person = require("../models/Person");

// Validate expense data
async function validateExpense(req, res, next) {
  try {
    const { description, amount, paidBy } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Expense description is required"
      });
    }

    if (
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0"
      });
    }

    if (typeof paidBy !== "string" || !paidBy.trim()) {
      return res.status(400).json({
        success: false,
        message: "Paid by is required"
      });
    }

    const person = await Person.findOne({
      name: {
        $regex: `^${paidBy.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: "i"
      }
    });

    if (!person) {
      return res.status(400).json({
        success: false,
        message: "Selected person does not exist"
      });
    }

    req.body.description = description.trim();
    req.body.amount = Number(amount);
    req.body.paidBy = person.name;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Expense validation failed"
    });
  }
}

// 1. Add a new expense
router.post("/", validateExpense, async (req, res) => {
  try {
    const expense = new Expense(req.body);
    const savedExpense = await expense.save();

    res.status(201).json({
      success: true,
      message: "Expense added successfully!",
      data: savedExpense
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// 2. Get all expenses (newest first)
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: expenses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 3. Update an expense
router.put("/:id", validateExpense, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense updated successfully!",
      data: expense
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// 4. Delete an expense
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully!"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
