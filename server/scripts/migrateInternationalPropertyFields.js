const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Property = require('../models/Property');

const migrateProperties = async () => {
  await connectDB();

  const result = await Property.updateMany(
    {
      currency: { $exists: false },
      country: { $not: /^\s*(?:United States|US|USA)\s*$/i },
    },
    [
      {
        $set: {
          country: 'Nigeria',
          currency: 'NGN',
          areaUnit: 'sqm',
          rentPeriod: {
            $cond: [{ $eq: ['$listingType', 'rent'] }, 'yearly', 'monthly'],
          },
        },
      },
    ]
  );

  console.log(`Updated ${result.modifiedCount} legacy property record(s). Prices were not changed.`);
  await mongoose.disconnect();
};

migrateProperties().catch(async (error) => {
  console.error('Property migration failed:', error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
