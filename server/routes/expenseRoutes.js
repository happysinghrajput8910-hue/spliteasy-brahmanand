
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");

// Validate expense data and verify group ownership
async function validateExpense(req, res, next) {
  try {
    const { description, amount, paidBy, groupId } = req.body;

    if (!description || typeof description !== "string" || !description.trim()) {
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

    if (!groupId || !mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "A valid group ID is required"
      });
    }

    const group = await Group.findOne({
      _id: groupId,
      owner: req.user.id
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found or access denied"
      });
    }

    const person = group.members.find(
      member => member.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!person) {
      return res.status(400).json({
        success: false,
        message: "Selected person is not a member of this group"
      });
    }

    req.body.description = description.trim();
    req.body.amount = Number(amount);
    req.body.paidBy = person;
    req.body.group = group._id;

    delete req.body.groupId;

    next();
  } catch (error) {
    console.error("Expense Validation Error:", error);

    res.status(500).json({
      success: false,
      message: "Expense validation failed"
    });
  }
}

// 1. Add a new expense
router.post("/", authMiddleware, validateExpense, async (req, res) => {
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


// 2. Get expenses for a specific group
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { groupId } = req.query;

    if (!groupId || !mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "A valid group ID is required"
      });
    }

    const group = await Group.findOne({
      _id: groupId,
      owner: req.user.id
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found or access denied"
      });
    }

    const expenses = await Expense.find({
      group: group._id
    }).sort({ date: -1 });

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
router.put("/:id", authMiddleware, validateExpense, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        group: req.body.group
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found or access denied"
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
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const groups = await Group.find({
      owner: req.user.id
    }).select("_id");

    const groupIds = groups.map(group => group._id);

    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      group: { $in: groupIds }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found or access denied"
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
