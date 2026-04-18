/**
 * Fix Admin Login by Updating Password Hashes
 * Run this script to update all test accounts with valid bcrypt hashes
 * Usage: node fix-admin-login.js
 */

const mysql = require('mysql2/promise');

async function fixAdminLogin() {
  try {
    console.log('🔧 Fixing Admin Login Issue...\n');

    // Create connection
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Change if you have a password
      database: 'red_life_db'
    });

    console.log('✅ Connected to database\n');

    // Updated test accounts with correct bcrypt hashes
    const updates = [
      { email: 'admin@redlife.com', hash: '$2a$10$U/ZajWJnrYbl2SENlzF8HOUGn1bwEDCMVpZSJEk56qs/0sHVPGiIK', role: 'admin' },
      { email: 'rahim@email.com', hash: '$2a$10$CkPgokVdEz4Z/ivZOyC2.unexXmXJCBwsBmvCGx7xGH1N9hTr9vnO', role: 'donor' },
      { email: 'fatema@email.com', hash: '$2a$10$pdrvaX7z4PnBPyt0f03Ksesfgk.Vc5jQL2uvh4ngaYKOFMBxjh68.', role: 'donor' },
      { email: 'ahmed@email.com', hash: '$2a$10$h7NsUP3YluVjs2PpYbrfoOZmxVOkPHE.hAvtAPKb/YPusBWQVfrM2', role: 'donor' },
      { email: 'sophia@email.com', hash: '$2a$10$tbLSM.2MIGb.LLU5oxuFsOyGsdfCg6bSiY/F/cTimxZtzrYocJ5F2', role: 'donor' },
      { email: 'jalal@email.com', hash: '$2a$10$7Q79WmeIE/T08Z5H59VtJ.36oldGdZWjwEPg7cNkUxV6P/UbKSLUq', role: 'donor' },
      { email: 'req1@email.com', hash: '$2a$10$yQoWhKUfx9osSGzPIiWUquInDH7ZKOeA/Jz1MqNlo0.xKXNin82b.', role: 'requester' },
      { email: 'req2@email.com', hash: '$2a$10$7RU30YTi/ZJQ4uYcxJ/Nauf1SMmsoBgEjdKk8682vI2RmQsti5fqa', role: 'requester' }
    ];

    console.log('📋 Updating password hashes...\n');

    for (const account of updates) {
      await connection.query(
        'UPDATE users SET password_hash = ? WHERE email = ?',
        [account.hash, account.email]
      );
      console.log(`✅ Updated ${account.email} (${account.role})`);
    }

    console.log('\n✅ All accounts updated successfully!\n');

    // Verify admin account
    const [adminAccount] = await connection.query(
      'SELECT id, name, email, role FROM users WHERE email = ? AND role = ?',
      ['admin@redlife.com', 'admin']
    );

    if (adminAccount.length > 0) {
      console.log('🎉 Admin Account Verified:');
      console.log(`   Name: ${adminAccount[0].name}`);
      console.log(`   Email: ${adminAccount[0].email}`);
      console.log(`   Role: ${adminAccount[0].role}\n`);
      console.log('📝 You can now login with:');
      console.log('   Email: admin@redlife.com');
      console.log('   Password: admin123\n');
    } else {
      console.log('❌ Admin account not found!');
    }

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure:');
    console.log('   1. MySQL/XAMPP is running');
    console.log('   2. Database "red_life_db" exists');
    console.log('   3. Update the password in this script if needed\n');
    process.exit(1);
  }
}

fixAdminLogin();
