import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
export declare class StoresService {
    private readonly repo;
    constructor(repo: Repository<Store>);
    findAll(name?: string, userId?: number): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        owner_id: number;
        owner: {
            id: number;
            name: string;
            email: string;
        } | null;
        averageRating: number | null;
        userRating: number | null;
        userRatingId: number | null;
        ratingCount: number;
    }[]>;
    findOne(id: number): Promise<{
        averageRating: number | null;
        id: number;
        name: string;
        email: string;
        address: string;
        owner_id: number;
        owner: import("../users/user.entity").User;
        ratings: import("../ratings/rating.entity").Rating[];
        createdAt: Date;
    }>;
    create(dto: CreateStoreDto): Promise<Store>;
}
