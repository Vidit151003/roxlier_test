import { RatingsService } from './ratings.service';
import { SubmitRatingDto } from './dto/submit-rating.dto';
declare class UpdateRatingDto {
    rating: number;
}
export declare class RatingsController {
    private readonly svc;
    constructor(svc: RatingsService);
    submit(req: any, dto: SubmitRatingDto): Promise<import("./rating.entity").Rating>;
    update(req: any, id: number, dto: UpdateRatingDto): Promise<import("./rating.entity").Rating>;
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
export {};
