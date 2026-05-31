import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.entity';
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    constructor(users: Repository<User>, jwt: JwtService);
    signup(body: {
        name: string;
        email: string;
        password: string;
        address?: string;
    }): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: import("../users/user.entity").UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }>;
    login(email: string, password: string): Promise<{
        access_token: string;
        user: {
            id: number;
            name: string;
            email: string;
            address: string;
            role: import("../users/user.entity").UserRole;
            createdAt: Date;
            ratings: import("../ratings/rating.entity").Rating[];
            stores: import("../stores/store.entity").Store[];
        };
    }>;
}
