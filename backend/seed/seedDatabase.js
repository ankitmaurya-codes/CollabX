require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Item = require('../models/Item');
const User = require('../models/User');
const ItemRequest = require('../models/ItemRequest');
const Vote = require('../models/Vote');
const BorrowRecord = require('../models/BorrowRecord');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { DEPARTMENTS, PRODUCTS_BY_DEPARTMENT } = require('./catalogData');

const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const seedDatabase = async () => {
  await connectDB();
  console.log('Starting idempotent CollabX database seed...');

  // 1. Upsert all 8 departments
  const deptMap = new Map();
  for (const deptData of DEPARTMENTS) {
    const dept = await Department.findOneAndUpdate(
      { slug: deptData.slug },
      {
        $set: {
          name: deptData.name,
          code: deptData.code,
          description: deptData.description,
          accentColor: deptData.accentColor,
          iconName: deptData.iconName,
          coverImage: deptData.coverImage,
          location: deptData.location,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
    deptMap.set(dept.slug, dept);
  }
  console.log(`Departments verified: ${deptMap.size}`);

  // 2. Upsert categories & 80 products without overwriting existing live quantities
  let createdItems = 0;
  let existingItems = 0;

  for (const [deptSlug, products] of Object.entries(PRODUCTS_BY_DEPARTMENT)) {
    const deptDoc = deptMap.get(deptSlug);
    if (!deptDoc) continue;

    for (const prod of products) {
      const catSlug = slugify(prod.categoryName);
      const categoryDoc = await Category.findOneAndUpdate(
        { slug: catSlug, department: deptDoc._id },
        {
          $setOnInsert: {
            name: prod.categoryName,
            slug: catSlug,
            department: deptDoc._id,
          },
        },
        { upsert: true, new: true }
      );

      const exists = await Item.findOne({ productId: prod.productId });
      if (!exists) {
        await Item.create({
          name: prod.name,
          productId: prod.productId,
          slug: slugify(prod.name),
          description: prod.description,
          department: deptDoc._id,
          category: categoryDoc._id,
          categoryName: prod.categoryName,
          image: prod.image,
          totalQuantity: prod.totalQuantity,
          availableQuantity: prod.availableQuantity,
          unitPrice: prod.unitPrice,
          status: prod.status,
          isBorrowable: prod.isBorrowable,
          isConsumable: prod.isConsumable,
          location: deptDoc.location,
        });
        createdItems += 1;
      } else {
        existingItems += 1;
      }
    }
  }
  console.log(`Products seeded: ${createdItems} created, ${existingItems} already present.`);

  // 3. Create documented demo accounts if not present (opt-out via SEED_DEMO_USERS=false)
  if (process.env.SEED_DEMO_USERS !== 'false') {
    const demoUsers = [
      {
        name: 'Aarav Sharma',
        email: 'admin@collabx.edu',
        password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
        campusId: 'ADM-001',
      },
      {
        name: 'Priya Nair',
        email: 'manager.lab@collabx.edu',
        password: process.env.DEMO_MANAGER_PASSWORD || 'Manager@123',
        role: 'manager',
        department: deptMap.get('computer-lab')._id,
        campusId: 'MGR-CMP-01',
      },
      {
        name: 'Rohan Verma',
        email: 'manager.sports@collabx.edu',
        password: process.env.DEMO_MANAGER_PASSWORD || 'Manager@123',
        role: 'manager',
        department: deptMap.get('sports')._id,
        campusId: 'MGR-SPT-01',
      },
      {
        name: 'Ananya Patel',
        email: 'student@collabx.edu',
        password: process.env.DEMO_STUDENT_PASSWORD || 'Student@123',
        role: 'student',
        campusId: 'STU-2026-101',
      },
      {
        name: 'Kabir Mehta',
        email: 'kabir.student@collabx.edu',
        password: process.env.DEMO_STUDENT_PASSWORD || 'Student@123',
        role: 'student',
        campusId: 'STU-2026-102',
      },
    ];

    for (const u of demoUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        await User.create(u);
      }
    }
    console.log('Demo accounts verified.');
  }

  // 4. Seed initial sample requests, votes, and borrow records only if collections are empty
  const reqCount = await ItemRequest.countDocuments();
  const student1 = await User.findOne({ email: 'student@collabx.edu' });
  const student2 = await User.findOne({ email: 'kabir.student@collabx.edu' });

  if (reqCount === 0 && student1) {
    const sampleRequests = [
      {
        title: 'FIFA Match Footballs (Size 5)',
        description: 'Additional match-grade footballs needed for evening inter-hostel practice.',
        department: deptMap.get('sports')._id,
        categoryName: 'Team Sports',
        requestedBy: student1._id,
        estimatedQuantity: 6,
        urgency: 'High',
        status: 'Pending',
      },
      {
        title: 'ESP32 Wi-Fi + BLE Dev Boards',
        description: 'IoT hackathon teams need ESP32 boards for wireless sensor prototypes.',
        department: deptMap.get('electronic-lab')._id,
        categoryName: 'Microcontrollers',
        requestedBy: student2 ? student2._id : student1._id,
        estimatedQuantity: 15,
        urgency: 'High',
        status: 'Under Review',
      },
      {
        title: 'Clean Code & System Design Books',
        description: 'Requesting latest edition software engineering interview prep references.',
        department: deptMap.get('library')._id,
        categoryName: 'Computer Science',
        requestedBy: student1._id,
        estimatedQuantity: 10,
        urgency: 'Medium',
        status: 'Approved',
      },
      {
        title: '20kg Adjustable Kettlebell Set',
        description: 'Current kettlebell rack is out of stock during peak evening hours.',
        department: deptMap.get('gym')._id,
        categoryName: 'Strength Training',
        requestedBy: student2 ? student2._id : student1._id,
        estimatedQuantity: 8,
        urgency: 'Medium',
        status: 'Pending',
      },
    ];

    for (const sr of sampleRequests) {
      const created = await ItemRequest.create(sr);
      await Vote.create({ request: created._id, user: sr.requestedBy });
      if (student2 && sr.requestedBy.toString() !== student2._id.toString()) {
        await Vote.create({ request: created._id, user: student2._id });
        created.votesCount = 2;
        await created.save();
      }
    }
    console.log('Initial community requests seeded.');
  }

  const borrowCount = await BorrowRecord.countDocuments();
  if (borrowCount === 0 && student1) {
    const multimeter = await Item.findOne({ productId: 'ELC-001' });
    const dataStructures = await Item.findOne({ productId: 'LIB-002' });
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    if (multimeter) {
      await BorrowRecord.create({
        item: multimeter._id,
        department: multimeter.department,
        user: student1._id,
        quantity: 1,
        expectedReturnDate: futureDate,
        status: 'Borrowed',
        purpose: 'ECE Mini-Project circuit debugging',
      });
    }
    if (dataStructures) {
      await BorrowRecord.create({
        item: dataStructures._id,
        department: dataStructures.department,
        user: student1._id,
        quantity: 1,
        expectedReturnDate: futureDate,
        status: 'Pending',
        purpose: 'Semester DSA exam preparation',
      });
    }
    console.log('Initial borrow records seeded.');
  }

  const notifCount = await Notification.countDocuments();
  if (notifCount === 0 && student1) {
    await Notification.create({
      recipient: student1._id,
      title: 'Welcome to CollabX!',
      message: 'All 8 campus departments and 80+ resources are live. Browse, borrow, or ask CampusBot anytime.',
      type: 'announcement',
      link: '/departments',
    });
  }

  const logCount = await ActivityLog.countDocuments();
  if (logCount === 0 && student1) {
    await ActivityLog.create({
      actor: student1._id,
      action: 'ECOSYSTEM_INITIALIZED',
      entityType: 'Department',
      details: 'CollabX smart campus ecosystem seeded with 8 departments and 80 products',
    });
  }

  // Final verification summary
  const totalDepts = await Department.countDocuments();
  const totalItems = await Item.countDocuments();
  console.log(`Seed complete -> Departments: ${totalDepts}, Products: ${totalItems}`);
};

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed error:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = seedDatabase;
