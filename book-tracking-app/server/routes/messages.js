const express = require('express');
const router = express.Router();
const Message = require('../models/message');
const sequenceGenerator = require('./sequenceGenerator');

router.get('/', (req, res) => {
  Message.find().populate('sender').then(messages => {
    res.status(200).json(messages);
  });
});

router.post('/', async (req, res, next) => {
  try {
    const id = await sequenceGenerator.nextId('messages');
    const message = await Message.create({
      id: id.toString(),
      subject: req.body.subject,
      text: req.body.text,
      sender: req.body.sender
    });
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req, res) => {
  Message.deleteOne({ id: req.params.id }).then(() => {
    res.status(204).json();
  });
});

module.exports = router;
