const Sequence = require('../models/sequence');

function SequenceGenerator() {}

const SEQUENCE_FIELDS = {
  books: 'maxBookId',
  authors: 'maxAuthorId',
  messages: 'maxMessageId'
};

const ALL_SEQUENCE_FIELDS = Object.values(SEQUENCE_FIELDS);

SequenceGenerator.prototype.nextId = async function (collection) {
  const field = SEQUENCE_FIELDS[collection];
  if (!field) throw new Error(`Unknown sequence collection: ${collection}`);

  const sequence = await Sequence.findOneAndUpdate(
    {},
    [
      {
        $set: Object.fromEntries(
          ALL_SEQUENCE_FIELDS.map(sequenceField => [
            sequenceField,
            sequenceField === field
              ? { $add: [{ $ifNull: [`$${sequenceField}`, 0] }, 1] }
              : { $ifNull: [`$${sequenceField}`, 0] }
          ])
        )
      }
    ],
    { new: true, upsert: true }
  );

  return sequence[field];
};

module.exports = new SequenceGenerator();
