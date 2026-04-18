/**
 * Generate bcrypt hashes for test accounts
 * Run this script to get the hashes for the SQL file
 */

const bcrypt = require('bcryptjs');

async function generateHashes() {
  const testAccounts = [
    { email: 'admin@redlife.com', password: 'admin123', role: 'admin' },
    { email: 'rahim@email.com', password: 'rahim123', role: 'donor' },
    { email: 'fatema@email.com', password: 'fatema123', role: 'donor' },
    { email: 'ahmed@email.com', password: 'ahmed123', role: 'donor' },
    { email: 'sophia@email.com', password: 'sophia123', role: 'donor' },
    { email: 'jalal@email.com', password: 'jalal123', role: 'donor' },
    { email: 'req1@email.com', password: 'req123', role: 'requester' },
    { email: 'req2@email.com', password: 'req123', role: 'requester' },
  ];

  console.log('Bcrypt Hashes for Test Accounts:');
  console.log('==================================\n');

  for (const account of testAccounts) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(account.password, salt);
    console.log(`Email: ${account.email}`);
    console.log(`Password: ${account.password}`);
    console.log(`Role: ${account.role}`);
    console.log(`Hash: ${hash}`);
    console.log('---');
  }
}

generateHashes().catch(err => console.error(err));
