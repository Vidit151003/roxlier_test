import { User } from '../users/user.entity';
import { Rating } from '../ratings/rating.entity';
export declare class Store {
    id: number;
    name: string;
    email: string;
    address: string;
    owner_id: number;
    owner: User;
    ratings: Rating[];
    createdAt: Date;
}
