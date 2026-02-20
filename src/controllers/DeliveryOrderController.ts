import { Request, Response } from 'express';
import { BaseController } from './BaseController';
import prisma from '../config/database';

export class DeliveryOrderController extends BaseController<any> {
    constructor() {
        super('deliveryOrder');
    }

    async getAll(req: Request, res: Response) {
        try {
            const { search } = req.query;
            const where: any = {};

            if (search) {
                where.OR = [
                    { do_number: { contains: String(search), mode: 'insensitive' } },
                    { subject: { contains: String(search), mode: 'insensitive' } }
                ];
            }

            if (req.query.status) {
                where.status = String(req.query.status);
            }

            if (req.query.so_id) {
                where.so_id = String(req.query.so_id);
            }

            const items = await this.model.findMany({
                where,
                include: {
                    sales_order: {
                        include: { quotation: { include: { customer: true } } }
                    },
                    items: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch delivery orders', details: error });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    sales_order: {
                        include: { quotation: { include: { customer: true } } }
                    },
                    items: true
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Delivery Order not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch delivery order', details: error });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const { items, so_id, status, ...data } = req.body;
            console.log('DO Create - Request body:', JSON.stringify(req.body, null, 2));

            // Auto-generate do_number if not provided
            const do_number = data.do_number && data.do_number.trim()
                ? data.do_number.trim()
                : `DO-${Date.now()}`;

            // Transform so_id to Prisma relation format
            const deliveryOrderData: any = {
                ...data,
                do_number,
                date: data.date ? new Date(data.date) : new Date(),
                status: status || 'pending',
                items: {
                    create: items
                }
            };

            // Add sales_order relation if so_id is provided
            if (so_id) {
                deliveryOrderData.sales_order = {
                    connect: { id: so_id }
                };
            }

            const result = await prisma.deliveryOrder.create({
                data: deliveryOrderData,
                include: {
                    items: true
                }
            });
            res.status(201).json(result);
        } catch (error: any) {
            console.error('DO Create Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to create delivery order', details: error.message, meta: error.meta });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { items, so_id, ...data } = req.body;
            console.log('DO Update - Request body:', JSON.stringify(req.body, null, 2));

            // Transform so_id to Prisma relation format
            const deliveryOrderData: any = {
                ...data,
                date: data.date ? new Date(data.date) : undefined,
                items: items ? {
                    deleteMany: {},
                    create: items
                } : undefined
            };

            // Add sales_order relation if so_id is provided
            if (so_id) {
                deliveryOrderData.sales_order = {
                    connect: { id: so_id }
                };
            }

            const result = await prisma.deliveryOrder.update({
                where: { id },
                data: deliveryOrderData,
                include: {
                    items: true
                }
            });
            res.json(result);
        } catch (error: any) {
            console.error('DO Update Error:', error.message, error.meta || error);
            res.status(400).json({ error: 'Failed to update delivery order', details: error.message, meta: error.meta });
        }
    }
}
