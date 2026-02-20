import { Request, Response } from 'express';
import prisma from '../config/database';

export class POAddressController {

    async getAll(req: Request, res: Response) {
        try {
            const userId = (req as any).user?.userId;
            const { type } = req.query;

            let query = `SELECT * FROM po_addresses WHERE user_id = $1::uuid`;
            const params: any[] = [userId];

            if (type) {
                query += ` AND type = $2`;
                params.push(type);
            }

            query += ` ORDER BY created_at DESC`;

            const rows = await prisma.$queryRawUnsafe(query, ...params);
            res.json({ data: rows });
        } catch (error: any) {
            console.error('POAddress getAll error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = (req as any).user?.userId;

            const rows: any[] = await prisma.$queryRawUnsafe(
                `SELECT * FROM po_addresses WHERE id = $1::uuid AND user_id = $2::uuid`,
                id, userId
            );
            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Not found' });
            }
            res.json({ data: rows[0] });
        } catch (error: any) {
            console.error('POAddress getById error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const userId = (req as any).user?.userId;
            const {
                type, label, to_name, company_name,
                address_line1, address_line2, city_postal,
                email, contact_person, tel, hp
            } = req.body;

            const rows: any[] = await prisma.$queryRawUnsafe(
                `INSERT INTO po_addresses
                    (type, label, to_name, company_name, address_line1, address_line2,
                     city_postal, email, contact_person, tel, hp, user_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::uuid)
                 RETURNING *`,
                type, label, to_name ?? null, company_name ?? null,
                address_line1 ?? null, address_line2 ?? null,
                city_postal ?? null, email ?? null,
                contact_person ?? null, tel ?? null, hp ?? null,
                userId
            );
            res.status(201).json({ data: rows[0] });
        } catch (error: any) {
            console.error('POAddress create error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = (req as any).user?.userId;
            const {
                type, label, to_name, company_name,
                address_line1, address_line2, city_postal,
                email, contact_person, tel, hp
            } = req.body;

            const rows: any[] = await prisma.$queryRawUnsafe(
                `UPDATE po_addresses
                 SET type=$1, label=$2, to_name=$3, company_name=$4,
                     address_line1=$5, address_line2=$6, city_postal=$7,
                     email=$8, contact_person=$9, tel=$10, hp=$11
                 WHERE id=$12::uuid AND user_id=$13::uuid
                 RETURNING *`,
                type, label, to_name ?? null, company_name ?? null,
                address_line1 ?? null, address_line2 ?? null,
                city_postal ?? null, email ?? null,
                contact_person ?? null, tel ?? null, hp ?? null,
                id, userId
            );

            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Not found' });
            }
            res.json({ data: rows[0] });
        } catch (error: any) {
            console.error('POAddress update error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userId = (req as any).user?.userId;

            await prisma.$executeRawUnsafe(
                `DELETE FROM po_addresses WHERE id=$1::uuid AND user_id=$2::uuid`,
                id, userId
            );
            res.json({ success: true });
        } catch (error: any) {
            console.error('POAddress delete error:', error);
            res.status(500).json({ error: error.message });
        }
    }
}
