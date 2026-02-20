import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class SalesOrderItemController extends BaseController<any> {
    constructor() {
        super('salesOrderItem');
    }

    // Override getAll to support filtering by so_id
    async getAll(req: Request, res: Response) {
        try {
            const { so_id } = req.query;

            const where: any = {};

            if (so_id) {
                where.so_id = so_id as string;
            }

            const items = await this.model.findMany({
                where: Object.keys(where).length > 0 ? where : undefined,
            });

            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch sales order items', details: error });
        }
    }
}
