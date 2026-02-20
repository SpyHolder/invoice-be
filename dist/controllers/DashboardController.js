"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const database_1 = __importDefault(require("../config/database"));
class DashboardController {
    async getStats(req, res) {
        try {
            const paidInvoices = await database_1.default.invoice.findMany({
                where: { payment_status: 'paid' },
                select: { grand_total: true }
            });
            const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (Number(inv.grand_total) || 0), 0);
            const pendingInvoicesCount = await database_1.default.invoice.count({
                where: { payment_status: 'unpaid' }
            });
            const allItems = await database_1.default.item.findMany({
                select: { stock: true, min_stock: true }
            });
            const lowStockItems = allItems.filter((item) => (item.stock ?? 0) <= (item.min_stock ?? 0)).length;
            const totalCustomers = await database_1.default.partner.count({
                where: { type: 'customer' }
            });
            res.json({
                totalRevenue,
                pendingInvoices: pendingInvoicesCount,
                lowStockItems,
                totalCustomers
            });
        }
        catch (error) {
            console.error('Dashboard Stats Error:', error);
            res.status(500).json({ error: 'Failed to fetch dashboard stats' });
        }
    }
}
exports.DashboardController = DashboardController;
//# sourceMappingURL=DashboardController.js.map