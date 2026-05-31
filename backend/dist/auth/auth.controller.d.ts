import { AuthService } from './auth.service';
declare class SignupDto {
    name: string;
    email: string;
    password: string;
    address?: string;
}
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    signup(dto: SignupDto): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: import("../users/user.entity").UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }>;
    login(dto: LoginDto): Promise<{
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
export {};
