const express = require('express');
const router = express.Router();
const Book = require('../models/book');
const sequenceGenerator = require('./sequenceGenerator');

router.get('/', async (req, res, next) => {
  try {
    const books = await Book.find().populate('author').sort({ id: 1 });
    res.status(200).json(books);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, author } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'The title field is required.' });
    }
    const book = await Book.create({
      id: String(await sequenceGenerator.nextId('books')),
      title: title.trim(), description, author: author || undefined
    });
    res.status(201).json(await book.populate('author'));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { title, description, author } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'The title field is required.' });
    }
    const book = await Book.findOneAndUpdate(
      { id: req.params.id },
      { title: title.trim(), description, author: author || undefined },
      { new: true, runValidators: true }
    ).populate('author');
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findOneAndDelete({ id: req.params.id });
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;

