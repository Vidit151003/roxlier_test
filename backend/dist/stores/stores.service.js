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
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const store_entity_1 = require("./store.entity");
let StoresService = class StoresService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async findAll(name, userId) {
        const qb = this.repo
            .createQueryBuilder('store')
            .leftJoinAndSelect('store.owner', 'owner')
            .leftJoinAndSelect('store.ratings', 'ratings');
        if (name)
            qb.andWhere('store.name ILIKE :name', { name: `%${name}%` });
        const stores = await qb.getMany();
        return stores.map((s) => {
            const avg = s.ratings.length > 0
                ? +(s.ratings.reduce((sum, r) => sum + r.rating, 0) / s.ratings.length).toFixed(2)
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
    async findOne(id) {
        const store = await this.repo.findOne({
            where: { id },
            relations: { owner: true, ratings: { user: true } },
        });
        if (!store)
            throw new common_1.NotFoundException('Store not found');
        const avg = store.ratings.length > 0
            ? +(store.ratings.reduce((sum, r) => sum + r.rating, 0) /
                store.ratings.length).toFixed(2)
            : null;
        return { ...store, averageRating: avg };
    }
    async create(dto) {
        const existing = await this.repo.findOne({ where: { email: dto.email } });
        if (existing)
            throw new common_1.ConflictException('Store email already in use');
        const store = this.repo.create(dto);
        return this.repo.save(store);
    }
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(store_entity_1.Store)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StoresService);
//# sourceMappingURL=stores.service.js.map