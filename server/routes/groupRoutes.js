
const express = require('express');
const Group = require('../models/Group');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Create a new group (Login required)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !Array.isArray(members)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a group name and members.'
      });
    }

    if (members.length < 2 || members.length > 6) {
      return res.status(400).json({
        success: false,
        message: 'A group must have between 2 and 6 members.'
      });
    }

    const cleanMembers = members
      .filter(member => typeof member === 'string')
      .map(member => member.trim())
      .filter(member => member.length > 0);

    if (cleanMembers.length !== members.length) {
      return res.status(400).json({
        success: false,
        message: 'All member names must be valid.'
      });
    }

    const group = await Group.create({
      name: name.trim(),
      owner: req.user.id,
      members: cleanMembers
    });

    res.status(201).json({
      success: true,
      message: 'Group created successfully.',
      group
    });

  } catch (error) {
    console.error('Create Group Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to create group.'
    });
  }
});

// Get groups created by the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      groups
    });

  } catch (error) {
    console.error('Get Groups Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch groups.'
    });
  }
});

module.exports = router;
