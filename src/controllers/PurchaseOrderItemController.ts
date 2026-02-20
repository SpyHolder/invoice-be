import { Request, Response } from 'express';
import prisma from '../config/database';
import { BaseController } from './BaseController';

export class PurchaseOrderItemController extends BaseController<any> {
    constructor() {
        super('purchaseOrderItem');
    }

    // Get all PO items, optionally filtered by po_id
    async getAll(req: Request, res: Response) {
        try {
            const { po_id } = req.query;

            const where: any = {};
            if (po_id) where.po_id = po_id as string;

            const items = await prisma.purchaseOrderItem.findMany({
                where,
                orderBy: { id: 'desc' } // Changed from created_at which doesn't exist in schema
            });

            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch purchase order items', details: error });
        }
    }

    // Get single PO item by ID
    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const item = await prisma.purchaseOrderItem.findUnique({
                where: { id }
            });

            if (!item) {
                res.status(404).json({ error: 'Purchase order item not found' });
                return;
            }

            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch purchase order item', details: error });
        }
    }

    // Create new PO item(s)
    async create(req: Request, res: Response) {
        try {
            const data = req.body;

            // Support bulk insert
            if (Array.isArray(data)) {
                const items = await prisma.purchaseOrderItem.createMany({
                    data,
                    skipDuplicates: true
                });
                res.status(201).json(items);
                return;
            }

            // Single insert
            const item = await prisma.purchaseOrderItem.create({
                data
            });

            res.status(201).json(item);
        } catch (error) {
            res.status(400).json({ error: 'Failed to create purchase order item', details: error });
        }
    }

    // Update PO item
    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = req.body;

            const item = await prisma.purchaseOrderItem.update({
                where: { id },
                data
            });

            res.json(item);
        } catch (error) {
            res.status(400).json({ error: 'Failed to update purchase order item', details: error });
        }
    }

    // Delete PO item(s)
    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { po_id } = req.query;

            if (id) {
                // Delete single item by ID
                await prisma.purchaseOrderItem.delete({
                    where: { id }
                });
            } else if (po_id) {
                // Delete all items for a PO
                await prisma.purchaseOrderItem.deleteMany({
                    where: { po_id: po_id as string }
                });
            } else {
                res.status(400).json({ error: 'Either id or po_id must be provided' });
                return;
            }

            res.status(204).send();
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete purchase order item', details: error });
        }
    }
}
