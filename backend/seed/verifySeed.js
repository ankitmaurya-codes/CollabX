require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Department = require('../models/Department');
const Item = require('../models/Item');

const verifySeed = async () => {
  await connectDB();
  const departments = await Department.find().sort({ name: 1 }).lean();
  console.log(`\nFound ${departments.length} departments:`);

  let totalProducts = 0;
  let allPassed = departments.length >= 8;

  for (const dept of departments) {
    const count = await Item.countDocuments({ department: dept._id });
    totalProducts += count;
    if (count < 10) allPassed = false;
    console.log(`- ${dept.name} (${dept.code}): ${count} products`);
  }

  console.log(`Total products in MongoDB: ${totalProducts}`);
  if (!allPassed || totalProducts < 80) {
    console.error('Verification FAILED: Expected 8 departments with >= 10 products each (80+ total).');
    process.exitCode = 1;
  } else {
    console.log('Verification PASSED: All 8 departments have >= 10 products.');
  }

  await mongoose.disconnect();
};

verifySeed().catch((err) => {
  console.error('Verification error:', err.message);
  process.exit(1);
});
