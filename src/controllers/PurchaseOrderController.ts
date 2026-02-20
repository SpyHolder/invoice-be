import { Request, Response } from 'express';
import { BaseController } from './BaseController';
import prisma from '../config/database';

export class PurchaseOrderController extends BaseController<any> {
    constructor() {
        super('purchaseOrder');
    }

    async getAll(req: Request, res: Response) {
        try {
            const items = await this.model.findMany({
                include: {
                    vendor: true,
                    items: true,
                    selected_terms: {
                        include: { term: true }
                    }
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch purchase orders', details: error });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    vendor: true,
                    items: true,
                    selected_terms: {
                        include: { term: true }
                    }
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Purchase Order not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch purchase order', details: error });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const { items, selected_terms, ...body } = req.body;
            console.log('PO Create - Request body:', JSON.stringify(req.body, null, 2));

            // Only pass known fields to Prisma
            const data: any = {
                po_number: body.po_number || `PO-${Date.now()}`,
                vendor_id: body.vendor_id || null,
                user_id: body.user_id || null,
                date: body.date ? new Date(body.date) : null,
                expected_delivery: body.expected_delivery ? new Date(body.expected_delivery) : null,
                quote_ref: body.quote_ref || null,
                shipping_info: body.shipping_info || null,
                delivery_address: body.delivery_address || null,
                subtotal: body.subtotal || 0,
                tax: body.tax || 0,
                total: body.total || 0,
                notes: body.notes || '',
                status: body.status || 'pending',
            };

            const result = await prisma.purchaseOrder.create({
                data: {
                    ...data,
                    items: items ? {
                        create: items.map((item: any) => ({
                            item_code: item.item_code || null,
                            description: item.description,
                            quantity: item.quantity,
                            unit_price: item.unit_price || 0,
                            total: item.total || 0,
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
            console.error('PO Create Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to create purchase order', details: error.message, meta: error.meta });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { items, selected_terms, ...body } = req.body;
            console.log('PO Update - Request body:', JSON.stringify(req.body, null, 2));

            // Only pass known fields to Prisma
            const data: any = {};
            if (body.po_number !== undefined) data.po_number = body.po_number;
            if (body.vendor_id !== undefined) data.vendor_id = body.vendor_id;
            if (body.date !== undefined) data.date = body.date ? new Date(body.date) : null;
            if (body.expected_delivery !== undefined) data.expected_delivery = body.expected_delivery ? new Date(body.expected_delivery) : null;
            if (body.quote_ref !== undefined) data.quote_ref = body.quote_ref;
            if (body.shipping_info !== undefined) data.shipping_info = body.shipping_info;
            if (body.delivery_address !== undefined) data.delivery_address = body.delivery_address;
            if (body.subtotal !== undefined) data.subtotal = body.subtotal;
            if (body.tax !== undefined) data.tax = body.tax;
            if (body.total !== undefined) data.total = body.total;
            if (body.notes !== undefined) data.notes = body.notes;
            if (body.status !== undefined) data.status = body.status;

            const result = await prisma.purchaseOrder.update({
                where: { id },
                data: {
                    ...data,
                    items: items ? {
                        deleteMany: {},
                        create: items.map((item: any) => ({
                            item_code: item.item_code || null,
                            description: item.description,
                            quantity: item.quantity,
                            unit_price: item.unit_price || 0,
                            total: item.total || 0,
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
            console.error('PO Update Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to update purchase order', details: error.message, meta: error.meta });
        }
    }
}
