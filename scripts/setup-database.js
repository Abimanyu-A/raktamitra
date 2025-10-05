#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🩸 RaktaMitra Database Setup\n');
console.log('This script will guide you through setting up your Supabase database.\n');

const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations');
const migrations = fs.readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort();

console.log('📋 Available migrations:');
migrations.forEach((migration, index) => {
  console.log(`   ${index + 1}. ${migration}`);
});

console.log('\n📖 Instructions:\n');
console.log('1. Open your Supabase project dashboard');
console.log('2. Go to the SQL Editor');
console.log('3. Run each migration file in order:\n');

migrations.forEach((migration, index) => {
  const filePath = path.join(migrationsDir, migration);
  console.log(`   ${index + 1}. Copy and run: supabase/migrations/${migration}`);
});

console.log('\n💡 Or use the Supabase CLI:\n');
console.log('   supabase db reset\n');

console.log('✅ After running migrations, your database will have:');
console.log('   - profiles table with user information');
console.log('   - donor_eligibility table for tracking donor status');
console.log('   - blood_requests table for patient requests');
console.log('   - transactions table for donation tracking');
console.log('   - notifications table for in-app notifications');
console.log('   - Row Level Security policies for data protection');
console.log('   - Helper functions for distance calculations\n');

console.log('🔐 Security features:');
console.log('   ✓ Users can only view their own data');
console.log('   ✓ Donors can view pending blood requests');
console.log('   ✓ Patients can manage their own requests');
console.log('   ✓ Secure notification system\n');

console.log('🚀 Once complete, your RaktaMitra app will be ready to use!');
