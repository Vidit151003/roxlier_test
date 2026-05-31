import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/user.entity';

export async function seed(ds: DataSource): Promise<void> {
  const repo = ds.getRepository(User);
  const exists = await repo.findOne({ where: { email: 'admin@example.com' } });
  if (!exists) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await repo.save(
      repo.create({
        name: 'System Admin',
        email: 'admin@example.com',
        password: hash,
        role: 'admin',
      }),
    );
    console.log('Seed: admin@example.com created (password: Admin@123)');
  }
}
