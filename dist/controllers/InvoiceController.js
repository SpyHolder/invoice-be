"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceController = void 0;
const BaseController_1 = require("./BaseController");
const database_1 = __importDefault(require("../config/database"));
class InvoiceController extends BaseController_1.BaseController {
    constructor() {
        super('invoice');
    }
    async getAll(req, res) {
        try {
            const { search } = req.query;
            const where = {};
            if (search) {
                where.invoice_number = {
                    contains: String(search),
                    mode: 'insensitive'
                };
            }
            const items = await this.model.findMany({
                where,
                include: {
                    customer: true,
                    sales_order: true,
                    items: true,
                    payments: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoices', details: error });
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    customer: true,
                    sales_order: true,
                    items: true,
                    payments: true
                }
            });
            if (!item)
                return res.status(404).json({ error: 'Invoice not found' });
            res.json(item);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoice', details: error });
        }
    }
    async create(req, res) {
        try {
            const { items, ...data } = req.body;
            const result = await database_1.default.invoice.create({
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
            res.status(400).json({ error: 'Failed to create invoice', details: error });
        }
    }
    async addPayment(req, res) {
        try {
            const { invoiceId } = req.params;
            const payment = await database_1.default.invoicePayment.create({
                data: {
                    ...req.body,
                    invoice_id: invoiceId
                }
            });
            res.status(201).json(payment);
        }
        catch (error) {
            res.status(400).json({ error: 'Failed to add payment', details: error });
        }
    }
}
exports.InvoiceController = InvoiceController;
//# sourceMappingURL=InvoiceController.js.map