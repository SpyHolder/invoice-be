"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotationController = void 0;
const BaseController_1 = require("./BaseController");
const database_1 = __importDefault(require("../config/database"));
class QuotationController extends BaseController_1.BaseController {
    constructor() {
        super('quotation');
    }
    async getAll(req, res) {
        try {
            const { search } = req.query;
            const where = {};
            if (search) {
                where.OR = [
                    { quotation_number: { contains: String(search), mode: 'insensitive' } },
                    { subject: { contains: String(search), mode: 'insensitive' } }
                ];
            }
            const items = await this.model.findMany({
                where,
                include: {
                    customer: true,
                    items: true
                },
                orderBy: { created_at: 'desc' }
            });
            res.json(items);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch quotations', details: error });
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    customer: true,
                    items: true,
                    selected_terms: {
                        include: {
                            term: true
                        }
                    }
                }
            });
            if (!item)
                return res.status(404).json({ error: 'Quotation not found' });
            res.json(item);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch quotation', details: error });
        }
    }
    async create(req, res) {
        try {
            const { items, selected_terms, ...data } = req.body;
            const result = await database_1.default.quotation.create({
                data: {
                    ...data,
                    items: {
                        create: items
                    },
                    selected_terms: selected_terms ? {
                        create: selected_terms.map((termId) => ({
                            term_id: termId
                        }))
                    } : undefined
                },
                include: {
                    items: true,
                    selected_terms: true
                }
            });
            res.status(201).json(result);
        }
        catch (error) {
            console.error(error);
            res.status(400).json({ error: 'Failed to create quotation', details: error });
        }
    }
}
exports.QuotationController = QuotationController;
//# sourceMappingURL=QuotationController.js.map