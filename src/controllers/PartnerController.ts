import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class PartnerController extends BaseController<any> {
    constructor() {
        super('partner');
    }

    // Override or add specific methods if needed
    // Example: Get only customers
    async getCustomers(req: Request, res: Response) {
        try {
            const customers = await this.model.findMany({
                where: { type: 'customer' },
                orderBy: { created_at: 'desc' }
            });
            res.json(customers);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch customers', details: error });
        }
    }

    async getVendors(req: Request, res: Response) {
        try {
            const vendors = await this.model.findMany({
                where: { type: 'vendor' },
                orderBy: { created_at: 'desc' }
            });
            res.json(vendors);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch vendors', details: error });
        }
    }
}
