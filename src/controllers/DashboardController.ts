import { Request, Response } from 'express';
import prisma from '../config/database';

export class DashboardController {

    async getStats(req: Request, res: Response): Promise<void> {
        try {
            // 1. Total Revenue (Paid Invoices)
            const paidInvoices = await prisma.invoice.findMany({
                where: { payment_status: 'paid' },
                select: { grand_total: true }
            });
            const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (Number(inv.grand_total) || 0), 0);

            // 2. Pending Invoices Count
            const pendingInvoicesCount = await prisma.invoice.count({
                where: { payment_status: 'unpaid' }
            });

            // 3. Low Stock Items
            // Prisma doesn't support direct column comparison in where clause
            const allItems = await prisma.item.findMany({
                select: { stock: true, min_stock: true }
            });
            const lowStockItems = allItems.filter((item: { stock: number | null, min_stock: number | null }) =>
                (item.stock ?? 0) <= (item.min_stock ?? 0)
            ).length;

            // 4. Total Customers
            const totalCustomers = await prisma.partner.count({
                where: { type: 'customer' }
            });

            res.json({
                totalRevenue,
                pendingInvoices: pendingInvoicesCount,
                lowStockItems,
                totalCustomers
            });
        } catch (error) {
            console.error('Dashboard Stats Error:', error);
            res.status(500).json({ error: 'Failed to fetch dashboard stats' });
        }
    }
}
