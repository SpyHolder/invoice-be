import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class CompanyController extends BaseController {
    constructor() {
        super('company');
    }
    async get(req: Request, res: Response) {
        try {
            const item = await this.model.findFirst({
                include: {
                    bank_accounts: true
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Company not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch company', details: error });
        }
    }
}
