"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RatingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const rating_entity_1 = require("./rating.entity");
let RatingsService = class RatingsService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async submit(userId, dto) {
        const existing = await this.repo.findOne({
            where: { user_id: userId, store_id: dto.store_id },
        });
        if (existing)
            throw new common_1.ConflictException('You already rated this store. Use PATCH to update.');
        const rating = this.repo.create({
            user_id: userId,
            store_id: dto.store_id,
            rating: dto.rating,
        });
        return this.repo.save(rating);
    }
    async update(ratingId, userId, newRating) {
        const rating = await this.repo.findOne({ where: { id: ratingId } });
        if (!rating)
            throw new common_1.NotFoundException('Rating not found');
        if (rating.user_id !== userId)
            throw new common_1.ForbiddenException('You can only update your own ratings');
        rating.rating = newRating;
        return this.repo.save(rating);
    }
    async getForStore(storeId) {
        const ratings = await this.repo.find({
            where: { store_id: storeId },
            relations: { user: true },
        });
        const avg = ratings.length > 0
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
};
exports.RatingsService = RatingsService;
exports.RatingsService = RatingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(rating_entity_1.Rating)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RatingsService);
//# sourceMappingURL=ratings.service.js.map