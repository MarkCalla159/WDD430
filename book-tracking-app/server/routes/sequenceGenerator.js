const Sequence = require('../models/sequence');

function SequenceGenerator() {}

SequenceGenerator.prototype.nextId = async function (collection) {
  const fields = {
    books: 'maxBookId',
    authors: 'maxAuthorId',
    messages: 'maxMessageId'
  };
  const field = fields[collection];
  if (!field) throw new Error(`Unknown sequence collection: ${collection}`);

  const sequence = await Sequence.findOneAndUpdate(
    {},
    {
      $inc: { [field]: 1 },
      $setOnInsert: { maxBookId: 0, maxAuthorId: 0, maxMessageId: 0 }
    },
    { new: true, upsert: true }
  );

  return sequence[field];
};

module.exports = new SequenceGenerator();
