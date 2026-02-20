import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class ItemController extends BaseController<any> {
    constructor() {
        super('item');
    }

    // Override getAll to support filtering
    async getAll(req: Request, res: Response) {
        try {
            const { description, name, search } = req.query;

            // Build where clause for filtering
            const where: any = {};

            if (description) {
                // Support both single value and array of values
                if (Array.isArray(description)) {
                    where.description = {
                        in: description
                    };
                } else {
                    where.description = {
                        contains: description as string,
                        mode: 'insensitive'
                    };
                }
            }

            if (name) {
                where.name = {
                    contains: name as string,
                    mode: 'insensitive'
                };
            }

            // General search across multiple fields
            if (search) {
                where.OR = [
                    { name: { contains: search as string, mode: 'insensitive' } },
                    { description: { contains: search as string, mode: 'insensitive' } },
                    { item_code: { contains: search as string, mode: 'insensitive' } }
                ];
            }

            const items = await this.model.findMany({
                where: Object.keys(where).length > 0 ? where : undefined,
                orderBy: { created_at: 'desc' }
            });

            res.json(items);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch items', details: error });
        }
    }
}
