import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Store } from './store.entity';
import { CreateStoreDto } from './dto/create-store.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private readonly repo: Repository<Store>,
  ) {}

  async findAll(name?: string, userId?: number) {
    const qb = this.repo
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner')
      .leftJoinAndSelect('store.ratings', 'ratings');

    if (name) qb.andWhere('store.name ILIKE :name', { name: `%${name}%` });

    const stores = await qb.getMany();

    return stores.map((s) => {
      const avg =
        s.ratings.length > 0
          ? +(
              s.ratings.reduce((sum, r) => sum + r.rating, 0) / s.ratings.length
            ).toFixed(2)
          : null;

      const userRatingObj = userId ? s.ratings.find((r) => r.user_id === userId) : null;
      const userRating = userRatingObj?.rating ?? null;
      const userRatingId = userRatingObj?.id ?? null;

      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        owner_id: s.owner_id,
        owner: s.owner
          ? { id: s.owner.id, name: s.owner.name, email: s.owner.email }
          : null,
        averageRating: avg,
        userRating,
        userRatingId,
        ratingCount: s.ratings.length,
      };
    });
  }

  async findOne(id: number) {
    const store = await this.repo.findOne({
      where: { id },
      relations: { owner: true, ratings: { user: true } },
    });
    if (!store) throw new NotFoundException('Store not found');
    const avg =
      store.ratings.length > 0
        ? +(
            store.ratings.reduce((sum, r) => sum + r.rating, 0) /
            store.ratings.length
          ).toFixed(2)
        : null;
    return { ...store, averageRating: avg };
  }

  async create(dto: CreateStoreDto) {
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Store email already in use');
    const store = this.repo.create(dto);
    return this.repo.save(store);
  }
}
