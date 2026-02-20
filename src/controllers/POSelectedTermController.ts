import { Request, Response } from 'express';
import prisma from '../config/database';
import { BaseController } from './BaseController';

export class POSelectedTermController extends BaseController<any> {
    constructor() {
        super('purchaseOrderSelectedTerm');
    }

    // Get all selected terms for PO, optionally filtered by po_id
    async getAll(req: Request, res: Response) {
        try {
            const { po_id } = req.query;

            const where: any = {};
            if (po_id) where.po_id = po_id as string;

            const selectedTerms = await prisma.purchaseOrderSelectedTerm.findMany({
                where,
                include: {
                    term: true // Include term details (relation name from schema)
                },
                orderBy: { id: 'desc' } // createdAt field exists but using id for simplicity
            });

            res.json(selectedTerms);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch PO selected terms', details: error });
        }
    }

    // Get single selected term by ID
    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const selectedTerm = await prisma.purchaseOrderSelectedTerm.findUnique({
                where: { id },
                include: {
                    term: true
                }
            });

            if (!selectedTerm) {
                res.status(404).json({ error: 'PO selected term not found' });
                return;
            }

            res.json(selectedTerm);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch PO selected term', details: error });
        }
    }

    // Create new selected term(s)
    async create(req: Request, res: Response) {
        try {
            const data = req.body;

            // Support bulk insert
            if (Array.isArray(data)) {
                const terms = await prisma.purchaseOrderSelectedTerm.createMany({
                    data,
                    skipDuplicates: true
                });
                res.status(201).json(terms);
                return;
            }

            // Single insert
            const term = await prisma.purchaseOrderSelectedTerm.create({
                data
            });

            res.status(201).json(term);
        } catch (error) {
            res.status(400).json({ error: 'Failed to create PO selected term', details: error });
        }
    }

    // Update selected term
    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = req.body;

            const term = await prisma.purchaseOrderSelectedTerm.update({
                where: { id },
                data
            });

            res.json(term);
        } catch (error) {
            res.status(400).json({ error: 'Failed to update PO selected term', details: error });
        }
    }

    // Delete selected term(s)
    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { po_id } = req.query;

            if (id) {
                // Delete single term by ID
                await prisma.purchaseOrderSelectedTerm.delete({
                    where: { id }
                });
            } else if (po_id) {
                // Delete all terms for a PO
                await prisma.purchaseOrderSelectedTerm.deleteMany({
                    where: { po_id: po_id as string }
                });
            } else {
                res.status(400).json({ error: 'Either id or po_id must be provided' });
                return;
            }

            res.status(204).send();
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete PO selected term', details: error });
        }
    }
}
