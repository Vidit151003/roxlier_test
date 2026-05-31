import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
export declare class Rating {
    id: number;
    user_id: number;
    store_id: number;
    rating: number;
    createdAt: Date;
    user: User;
    store: Store;
}
