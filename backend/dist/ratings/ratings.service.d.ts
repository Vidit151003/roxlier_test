import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { SubmitRatingDto } from './dto/submit-rating.dto';
export declare class RatingsService {
    private readonly repo;
    constructor(repo: Repository<Rating>);
    submit(userId: number, dto: SubmitRatingDto): Promise<Rating>;
    update(ratingId: number, userId: number, newRating: number): Promise<Rating>;
    getForStore(storeId: number): Promise<{
        storeId: number;
        averageRating: number | null;
        count: number;
        ratings: {
            id: number;
            rating: number;
            createdAt: Date;
            user: {
                id: number;
                name: string;
                email: string;
            } | null;
        }[];
    }>;
}
