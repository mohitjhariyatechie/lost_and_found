import { connectToDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/user.model.js';
import { hashPassword } from '../src/utils/password.js';

const seedAdmin = async () => {
  await connectToDatabase();

  const passwordHash = await hashPassword(env.adminSeed.password);
  await User.findOneAndUpdate(
    { rollNumber: env.adminSeed.rollNumber },
    {
      ...env.adminSeed,
      role: 'admin',
      passwordHash
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true
    }
  );

  console.log(`Seeded admin ${env.adminSeed.rollNumber}`);
  process.exit(0);
};

seedAdmin().catch((error) => {
  console.error('Failed to seed admin', error);
  process.exit(1);
});
