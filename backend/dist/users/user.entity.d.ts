import { Rating } from '../ratings/rating.entity';
import { Store } from '../stores/store.entity';
export type UserRole = 'admin' | 'user' | 'store_owner';
export declare class User {
    id: number;
    name: string;
    email: string;
    password: string;
    address: string;
    role: UserRole;
    createdAt: Date;
    ratings: Rating[];
    stores: Store[];
}
