import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
export declare class UsersController {
    private readonly svc;
    constructor(svc: UsersService);
    findAll(name?: string, email?: string): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: import("./user.entity").UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }[]>;
    findOne(id: number): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: import("./user.entity").UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }>;
    create(dto: CreateUserDto): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: import("./user.entity").UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }>;
    updatePassword(req: any, dto: UpdatePasswordDto): Promise<{
        message: string;
    }>;
}
