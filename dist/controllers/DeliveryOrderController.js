"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryOrderController = void 0;
const BaseController_1 = require("./BaseController");
const database_1 = __importDefault(require("../config/database"));
class DeliveryOrderController extends BaseController_1.BaseController {
    constructor() {
        super('deliveryOrder');
    }
    async getAll(req, res) {
        try {
            const { search } = req.query;
            const where = {};
            if (search) {
                where.OR = [
                    { do_number: { contains: String(search), mode: 'insensitive' } },
                    { subject: { contains: String(search), mode: 'insensitive' } }
                ];
            }
            const items = await this.model.findMany({
                where,
                include: {
                    sales_order: {
                        include: { quotation: { include: { customer: true } } }
                    },
                    items: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch delivery orders', details: error });
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    sales_order: {
                        include: { quotation: { include: { customer: true } } }
                    },
                    items: true
                }
            });
            if (!item)
                return res.status(404).json({ error: 'Delivery Order not found' });
            res.json(item);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch delivery order', details: error });
        }
    }
    async create(req, res) {
        try {
            const { items, ...data } = req.body;
            const result = await database_1.default.deliveryOrder.create({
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
            res.status(400).json({ error: 'Failed to create delivery order', details: error });
        }
    }
}
exports.DeliveryOrderController = DeliveryOrderController;
//# sourceMappingURL=DeliveryOrderController.js.map