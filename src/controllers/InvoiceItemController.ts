import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class InvoiceItemController extends BaseController<any> {
    constructor() {
        super('invoiceItem');
    }

    // Override getAll to support filtering by invoice_id
    async getAll(req: Request, res: Response) {
        try {
            const { invoice_id } = req.query;

            const where: any = {};

            if (invoice_id) {
                where.invoice_id = invoice_id as string;
            }

            const items = await this.model.findMany({
                where: Object.keys(where).length > 0 ? where : undefined,
                orderBy: { created_at: 'desc' }
            });

            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoice items', details: error });
        }
    }
}
