import { Request, Response } from 'express';
import prisma from '../config/database';

export class BaseController<T = any> {
    protected model: any;

    constructor(modelName: string) {
        this.model = (prisma as any)[modelName];
    }

    async getAll(req: Request, res: Response) {
        try {
            const items = await this.model.findMany();
            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch items', details: error });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({ where: { id } });
            if (!item) {
                res.status(404).json({ error: 'Item not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch item', details: error });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const item = await this.model.create({ data: req.body });
            res.status(201).json(item);
        } catch (error) {
            res.status(400).json({ error: 'Failed to create item', details: error });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.update({
                where: { id },
                data: req.body,
            });
            res.json(item);
        } catch (error) {
            res.status(400).json({ error: 'Failed to update item', details: error });
        }
    }

    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.model.delete({ where: { id } });
            res.status(204).send();
        } catch (error) {
            res.status(400).json({ error: 'Failed to delete item', details: error });
        }
    }
}
