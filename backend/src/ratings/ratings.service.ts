import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { SubmitRatingDto } from './dto/submit-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating) private readonly repo: Repository<Rating>,
  ) {}

  async submit(userId: number, dto: SubmitRatingDto) {
    const existing = await this.repo.findOne({
      where: { user_id: userId, store_id: dto.store_id },
    });
    if (existing) throw new ConflictException('You already rated this store. Use PATCH to update.');
    const rating = this.repo.create({
      user_id: userId,
      store_id: dto.store_id,
      rating: dto.rating,
    });
    return this.repo.save(rating);
  }

  async update(ratingId: number, userId: number, newRating: number) {
    const rating = await this.repo.findOne({ where: { id: ratingId } });
    if (!rating) throw new NotFoundException('Rating not found');
    if (rating.user_id !== userId)
      throw new ForbiddenException('You can only update your own ratings');
    rating.rating = newRating;
    return this.repo.save(rating);
  }

  async getForStore(storeId: number) {
    const ratings = await this.repo.find({
      where: { store_id: storeId },
      relations: { user: true },
    });
    const avg =
      ratings.length > 0
        ? +(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(2)
        : null;
    return {
      storeId,
      averageRating: avg,
      count: ratings.length,
      ratings: ratings.map((r) => ({
        id: r.id,
        rating: r.rating,
        createdAt: r.createdAt,
        user: r.user
          ? { id: r.user.id, name: r.user.name, email: r.user.email }
          : null,
      })),
    };
  }
}
