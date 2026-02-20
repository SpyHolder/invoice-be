import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class InvoiceDeliverySectionController extends BaseController<any> {
    constructor() {
        super('invoiceDeliverySection');
    }

    // Override getAll to support filtering by invoice_id and do_id
    async getAll(req: Request, res: Response) {
        try {
            const { invoice_id, do_id } = req.query;

            // Build where clause for filtering
            const where: any = {};

            if (invoice_id) {
                where.invoice_id = invoice_id as string;
            }

            if (do_id) {
                where.do_id = do_id as string;
            }

            const sections = await this.model.findMany({
                where: Object.keys(where).length > 0 ? where : undefined,
                include: {
                    delivery_order: {
                        select: {
                            do_number: true,
                            date: true,
                            status: true
                        }
                    }
                },
                orderBy: { section_number: 'asc' }
            });

            res.json(sections);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoice delivery sections', details: error });
        }
    }
}
