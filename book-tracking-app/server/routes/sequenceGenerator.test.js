const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const Sequence = require('../models/sequence');
const sequenceGenerator = require('./sequenceGenerator');

const mongoUri = process.env.MONGODB_URI;

test('sequence generator regression tests require MONGODB_URI', { skip: !mongoUri }, async t => {
  const databaseName = `book_tracker_sequence_test_${Date.now()}`;
  const testUri = new URL(mongoUri);
  testUri.pathname = `/${databaseName}`;

  await mongoose.connect(testUri.toString());
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  await Sequence.deleteMany({});

  await t.test('starts at 1 for an empty database and preserves other counters', async () => {
    assert.equal(await sequenceGenerator.nextId('books'), 1);
    assert.equal(await sequenceGenerator.nextId('authors'), 1);
    assert.equal(await sequenceGenerator.nextId('messages'), 1);

    const sequence = await Sequence.findOne().lean();
    assert.deepEqual(
      {
        maxBookId: sequence.maxBookId,
        maxAuthorId: sequence.maxAuthorId,
        maxMessageId: sequence.maxMessageId
      },
      { maxBookId: 1, maxAuthorId: 1, maxMessageId: 1 }
    );
  });

  await t.test('allocates unique IDs for concurrent requests', async () => {
    const ids = await Promise.all(
      Array.from({ length: 30 }, () => sequenceGenerator.nextId('books'))
    );
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual([...ids].sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 2));
  });

  await t.test('rejects unknown collections without changing the sequence', async () => {
    await assert.rejects(
      () => sequenceGenerator.nextId('reviews'),
      /Unknown sequence collection: reviews/
    );
    const sequence = await Sequence.findOne().lean();
    assert.equal(sequence.maxBookId, 31);
  });
});
