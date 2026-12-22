
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: ""
    },

    description: {
      type: String,
      required: [true, "Expense description is required"],
      trim: true
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      validate: {
        validator: function(value) {
          return value > 0;
        },
        message: "Amount must be greater than 0"
      }
    },

    category: {
      type: String,
      enum: [
        "Food",
        "Travel",
        "Accommodation",
        "Shopping",
        "Entertainment",
        "Other"
      ],
      default: "Other"
    },

    paidBy: {
      type: String,
      required: [true, "Paid by is required"],
      trim: true
    },

    group: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Group",
  required: [true, "Group is required"]
},

    date: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Expense", expenseSchema);
