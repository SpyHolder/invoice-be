"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartnerController = void 0;
const BaseController_1 = require("./BaseController");
class PartnerController extends BaseController_1.BaseController {
    constructor() {
        super('partner');
    }
    async getCustomers(req, res) {
        try {
            const customers = await this.model.findMany({
                where: { type: 'customer' },
                orderBy: { created_at: 'desc' }
            });
            res.json(customers);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch customers', details: error });
        }
    }
    async getVendors(req, res) {
        try {
            const vendors = await this.model.findMany({
                where: { type: 'vendor' },
                orderBy: { created_at: 'desc' }
            });
            res.json(vendors);
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to fetch vendors', details: error });
        }
    }
}
exports.PartnerController = PartnerController;
//# sourceMappingURL=PartnerController.js.map