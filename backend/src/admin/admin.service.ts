import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Store) private readonly stores: Repository<Store>,
    @InjectRepository(Rating) private readonly ratings: Repository<Rating>,
  ) {}

  async getStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.users.count(),
      this.stores.count(),
      this.ratings.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
  }
}
