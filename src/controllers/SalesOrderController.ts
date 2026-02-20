import { Request, Response } from 'express';
import { BaseController } from './BaseController';
import prisma from '../config/database';

export class SalesOrderController extends BaseController<any> {
    constructor() {
        super('salesOrder');
    }

    async getAll(req: Request, res: Response) {
        try {
            const { search } = req.query;
            const where: any = {};

            if (search) {
                where.OR = [
                    { so_number: { contains: String(search), mode: 'insensitive' } },
                    { customer_po_number: { contains: String(search), mode: 'insensitive' } }
                ];
            }

            if (req.query.status) {
                where.status = String(req.query.status);
            }

            if (req.query.customer_id) {
                where.quotation = {
                    customer_id: String(req.query.customer_id)
                };
            }

            const items = await this.model.findMany({
                where,
                include: {
                    quotation: {
                        include: { customer: true }
                    },
                    items: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch sales orders', details: error });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    quotation: {
                        include: { customer: true }
                    },
                    items: true,
                    delivery_orders: {
                        include: {
                            items: true
                        }
                    },
                    invoices: true
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Sales Order not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch sales order', details: error });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const { items, ...body } = req.body;
            console.log('SO Create - Request body:', JSON.stringify(req.body, null, 2));

            // Auto-generate so_number if not provided
            const so_number = body.so_number || `SO-${Date.now()}`;

            // Only pass known fields to Prisma
            const data: any = {
                so_number,
                quotation_id: body.quotation_id || null,
                customer_po_number: body.customer_po_number || null,
                project_schedule_date: body.project_schedule_date ? new Date(body.project_schedule_date) : null,
                date: body.date ? new Date(body.date) : null,
                status: body.status || 'draft',
                total_amount: body.total_amount || null,
            };

            const result = await prisma.salesOrder.create({
                data: {
                    ...data,
                    items: items ? {
                        create: items.map((item: any) => ({
                            description: item.description,
                            quantity: item.quantity,
                            uom: item.uom || null,
                            phase_name: item.phase_name || null,
                        }))
                    } : undefined
                },
                include: {
                    items: true
                }
            });
            res.status(201).json(result);
        } catch (error: any) {
            console.error('SO Create Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to create sales order', details: error.message, meta: error.meta });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { items, ...body } = req.body;
            console.log('SO Update - Request body:', JSON.stringify(req.body, null, 2));

            // Only pass known fields to Prisma
            const data: any = {};
            if (body.so_number !== undefined) data.so_number = body.so_number;
            if (body.quotation_id !== undefined) data.quotation_id = body.quotation_id;
            if (body.customer_po_number !== undefined) data.customer_po_number = body.customer_po_number;
            if (body.project_schedule_date !== undefined) data.project_schedule_date = body.project_schedule_date ? new Date(body.project_schedule_date) : null;
            if (body.date !== undefined) data.date = body.date ? new Date(body.date) : null;
            if (body.status !== undefined) data.status = body.status;
            if (body.total_amount !== undefined) data.total_amount = body.total_amount;

            const result = await prisma.salesOrder.update({
                where: { id },
                data: {
                    ...data,
                    items: items ? {
                        deleteMany: {},
                        create: items.map((item: any) => ({
                            description: item.description,
                            quantity: item.quantity,
                            uom: item.uom || null,
                            phase_name: item.phase_name || null,
                        }))
                    } : undefined
                },
                include: {
                    items: true
                }
            });
            res.json(result);
        } catch (error: any) {
            console.error('SO Update Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to update sales order', details: error.message, meta: error.meta });
        }
    }
}
