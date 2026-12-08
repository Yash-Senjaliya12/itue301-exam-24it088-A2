require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Patel', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Meera Desai', specialization: 'Neurology', consultationFee: 1000, isAvailable: false }
  ]);
  const email = 'doctor@medislot.test';
  const hash = await bcrypt.hash('Doctor@123', 12);
  await User.findOneAndUpdate({ email }, {
    name: 'MediSlot Doctor', email, password: hash, phone: '9876543210', role: 'doctor'
  }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
  console.log('Seeded 3 doctors and doctor login doctor@medislot.test / Doctor@123');
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
