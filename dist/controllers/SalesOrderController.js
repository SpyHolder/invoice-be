"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SalesOrderController = void 0;
const BaseController_1 = require("./BaseController");
const database_1 = __importDefault(require("../config/database"));
class SalesOrderController extends BaseController_1.BaseController {
    constructor() {
        super('salesOrder');
    }
    async getAll(req, res) {
        try {
            const { search } = req.query;
            const where = {};
            if (search) {
                where.OR = [
                    { so_number: { contains: String(search), mode: 'insensitive' } },
                    { customer_po_number: { contains: String(search), mode: 'insensitive' } }
                ];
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
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch sales orders', details: error });
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    quotation: {
                        include: { customer: true }
                    },
                    items: true,
                    delivery_orders: true,
                    invoices: true
                }
            });
            if (!item)
                return res.status(404).json({ error: 'Sales Order not found' });
            res.json(item);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch sales order', details: error });
        }
    }
    async create(req, res) {
        try {
            const { items, ...data } = req.body;
            const result = await database_1.default.salesOrder.create({
                data: {
                    ...data,
                    items: {
                        create: items
                    }
                },
                include: {
                    items: true
                }
            });
            res.status(201).json(result);
        }
        catch (error) {
            res.status(400).json({ error: 'Failed to create sales order', details: error });
        }
    }
}
exports.SalesOrderController = SalesOrderController;
//# sourceMappingURL=SalesOrderController.js.map