const bcrypt = require('bcryptjs');

// Generate hash for password "admin123" with salt rounds 10
async function generateHash() {
  const password = 'admin123';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('\nUse this hash in your SQL INSERT statement');
  console.log('\nSQL Command:');
  console.log(`INSERT INTO users (name, email, password_hash, phone, role, division, district, blood_group, is_active) VALUES ('System Administrator', 'admin@redlife.com', '${hash}', '01700000001', 'admin', 'Dhaka', 'Dhaka', 'O+', TRUE);`);
}

generateHash();
