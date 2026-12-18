
const express = require('express')
const mongoose = require('mongoose')
const Person = require('../models/Person')
const Expense = require('../models/Expense')

const router = express.Router()

// GET: Get all people
router.get('/', async (req, res) => {
  try {
    const people = await Person.find().sort({ name: 1 })

    res.status(200).json({
      success: true,
      data: people,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch people',
    })
  }
})

// POST: Add a new person
router.post('/', async (req, res) => {
  try {
    const name = req.body.name?.trim()

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Person name is required',
      })
    }

    const existingPerson = await Person.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    })

    if (existingPerson) {
      return res.status(400).json({
        success: false,
        message: 'This person already exists',
      })
    }

    const person = await Person.create({ name })

    res.status(201).json({
      success: true,
      message: 'Person added successfully',
      data: person,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'This person already exists',
      })
    }

    res.status(500).json({
      success: false,
      message: 'Failed to add person',
    })
  }
})

// DELETE: Delete a person and their expenses
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Person not found',
      })
    }

    const person = await Person.findById(req.params.id)

    if (!person) {
      return res.status(404).json({
        success: false,
        message: 'Person not found',
      })
    }

    // Delete all expenses paid by this person
    await Expense.deleteMany({ paidBy: person.name })

    await Person.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Person and their expenses deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete person',
    })
  }
})

module.exports = router
