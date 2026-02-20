"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseController = void 0;
const database_1 = __importDefault(require("../config/database"));
class BaseController {
    constructor(modelName) {
        this.model = database_1.default[modelName];
    }
    async getAll(req, res) {
        try {
            const items = await this.model.findMany();
            res.json(items);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch items', details: error });
        }
    }
    async getById(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({ where: { id } });
            if (!item)
                return res.status(404).json({ error: 'Item not found' });
            res.json(item);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch item', details: error });
        }
    }
    async create(req, res) {
        try {
            const item = await this.model.create({ data: req.body });
            res.status(201).json(item);
        }
        catch (error) {
            res.status(400).json({ error: 'Failed to create item', details: error });
        }
    }
    async update(req, res) {
        try {
            const { id } = req.params;
            const item = await this.model.update({
                where: { id },
                data: req.body,
            });
            res.json(item);
        }
        catch (error) {
            res.status(400).json({ error: 'Failed to update item', details: error });
        }
    }
    async delete(req, res) {
        try {
            const { id } = req.params;
            await this.model.delete({ where: { id } });
            res.status(204).send();
        }
        catch (error) {
            res.status(400).json({ error: 'Failed to delete item', details: error });
        }
    }
}
exports.BaseController = BaseController;
//# sourceMappingURL=BaseController.js.map