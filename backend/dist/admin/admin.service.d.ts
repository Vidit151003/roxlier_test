import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
export declare class AdminService {
    private readonly users;
    private readonly stores;
    private readonly ratings;
    constructor(users: Repository<User>, stores: Repository<Store>, ratings: Repository<Rating>);
    getStats(): Promise<{
        totalUsers: number;
        totalStores: number;
        totalRatings: number;
    }>;
}
