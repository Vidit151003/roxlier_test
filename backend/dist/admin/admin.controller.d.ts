import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly svc;
    constructor(svc: AdminService);
    getStats(): Promise<{
        totalUsers: number;
        totalStores: number;
        totalRatings: number;
    }>;
}
