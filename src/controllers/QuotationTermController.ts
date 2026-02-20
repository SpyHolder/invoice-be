import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class QuotationTermController extends BaseController {
    constructor() {
        super('quotationTerm');
    }

    // Override getAll to support filtering by is_active and ordering
    async getAll(req: Request, res: Response) {
        try {
            const { is_active } = req.query;

            const where: any = {};
            if (is_active !== undefined) {
                where.is_active = is_active === 'true';
            }

            const items = await this.model.findMany({
                where,
                orderBy: [
                    { category: 'asc' },
                    { sort_order: 'asc' }
                ]
            });
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch quotation terms', details: error });
        }
    }
}
