import { Request, Response } from 'express';
import { BaseController } from './BaseController';
import prisma from '../config/database';

export class QuotationController extends BaseController<any> {
    constructor() {
        super('quotation');
    }

    // Override getAll to include relations
    async getAll(req: Request, res: Response) {
        try {
            const { search } = req.query;
            const where: any = {};

            if (search) {
                where.OR = [
                    { quotation_number: { contains: String(search), mode: 'insensitive' } },
                    { subject: { contains: String(search), mode: 'insensitive' } }
                ];
            }

            const items = await this.model.findMany({
                where,
                include: {
                    customer: true,
                    items: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch quotations', details: error });
        }
    }

    // Override getById to include relations
    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    customer: true,
                    items: true,
                    selected_terms: {
                        include: {
                            term: true
                        }
                    }
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Quotation not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch quotation', details: error });
        }
    }

    // Create with items
    async create(req: Request, res: Response) {
        try {
            const { items, selected_terms, ...body } = req.body;

            // Auto-generate quotation number
            const quoteNum = body.quotation_number || body.quote_number || `CNK-Q-${Date.now()}`;

            // Only pass known fields to Prisma
            const data: any = {
                quotation_number: quoteNum,
                quote_number: quoteNum,
                customer_id: body.customer_id || null,
                date: body.date ? new Date(body.date) : null,
                validity_date: body.validity_date ? new Date(body.validity_date) : null,
                subject: body.subject || null,
                contact: body.contact || null,
                rfq_ref_no: body.rfq_ref_no || null,
                subtotal: body.subtotal || 0,
                discount_amount: body.discount_amount || 0,
                gst_rate: body.gst_rate || 0,
                total_amount: body.total_amount || 0,
                status: body.status || 'draft',
                user_id: body.user_id || null,
            };

            const result = await prisma.quotation.create({
                data: {
                    ...data,
                    items: items ? {
                        create: items.map((item: any) => ({
                            item_description: item.item_description,
                            quantity: item.quantity,
                            uom: item.uom || null,
                            unit_price: item.unit_price || 0,
                            disc_percent: item.disc_percent || 0,
                            disc_amount: item.disc_amount || 0,
                            total_price: item.total_price || 0,
                        }))
                    } : undefined,
                    selected_terms: selected_terms ? {
                        create: selected_terms.map((termId: string) => ({
                            term_id: termId
                        }))
                    } : undefined
                },
                include: {
                    items: true,
                    selected_terms: true
                }
            });

            res.status(201).json(result);
        } catch (error: any) {
            console.error(error);
            res.status(400).json({ error: 'Failed to create quotation', details: error.message, meta: error.meta });
        }
    }
    // Update with items
    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { items, selected_terms, ...body } = req.body;

            // Only pass known fields to Prisma
            const data: any = {};
            if (body.customer_id !== undefined) data.customer_id = body.customer_id;
            if (body.date !== undefined) data.date = body.date ? new Date(body.date) : null;
            if (body.validity_date !== undefined) data.validity_date = body.validity_date ? new Date(body.validity_date) : null;
            if (body.subject !== undefined) data.subject = body.subject;
            if (body.contact !== undefined) data.contact = body.contact;
            if (body.rfq_ref_no !== undefined) data.rfq_ref_no = body.rfq_ref_no;
            if (body.subtotal !== undefined) data.subtotal = body.subtotal;
            if (body.discount_amount !== undefined) data.discount_amount = body.discount_amount;
            if (body.gst_rate !== undefined) data.gst_rate = body.gst_rate;
            if (body.total_amount !== undefined) data.total_amount = body.total_amount;
            if (body.status !== undefined) data.status = body.status;

            const result = await prisma.quotation.update({
                where: { id },
                data: {
                    ...data,
                    items: items ? {
                        deleteMany: {},
                        create: items.map((item: any) => ({
                            item_description: item.item_description,
                            quantity: item.quantity,
                            uom: item.uom || null,
                            unit_price: item.unit_price || 0,
                            disc_percent: item.disc_percent || 0,
                            disc_amount: item.disc_amount || 0,
                            total_price: item.total_price || 0,
                        }))
                    } : undefined,
                    selected_terms: selected_terms ? {
                        deleteMany: {},
                        create: selected_terms.map((termId: string) => ({
                            term_id: termId
                        }))
                    } : undefined
                },
                include: {
                    items: true,
                    selected_terms: true
                }
            });

            res.json(result);
        } catch (error: any) {
            console.error(error);
            res.status(400).json({ error: 'Failed to update quotation', details: error.message, meta: error.meta });
        }
    }

    // Delete quotation and all its children (to avoid FK constraint errors)
    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;

            // Delete children first to avoid FK constraint errors
            await prisma.quotationSelectedTerm.deleteMany({ where: { quotation_id: id } });
            await prisma.quotationItem.deleteMany({ where: { quotation_id: id } });
            await prisma.quotation.delete({ where: { id } });

            res.status(204).send();
        } catch (error: any) {
            console.error(error);
            res.status(400).json({ error: 'Failed to delete quotation', details: error.message });
        }
    }
}
