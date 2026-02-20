import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class DeliveryOrderItemController extends BaseController<any> {
    constructor() {
        super('deliveryOrderItem');
    }

    // Override getAll to support filtering by do_id
    async getAll(req: Request, res: Response) {
        try {
            const { do_id } = req.query;

            const where: any = {};

            if (do_id) {
                where.do_id = do_id as string;
            }

            const items = await this.model.findMany({
                where: Object.keys(where).length > 0 ? where : undefined,
                include: {
                    delivery_order: {
                        select: {
                            do_number: true,
                            subject: true,
                        }
                    }
                },
                orderBy: { id: 'asc' }
            });

            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch delivery order items', details: error });
        }
    }
}
