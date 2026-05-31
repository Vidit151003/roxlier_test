export declare class CreateUserDto {
    name: string;
    email: string;
    password: string;
    address?: string;
    role?: 'admin' | 'user' | 'store_owner';
}
