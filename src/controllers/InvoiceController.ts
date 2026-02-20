import { Request, Response } from 'express';
import { BaseController } from './BaseController';
import prisma from '../config/database';

export class InvoiceController extends BaseController<any> {
    constructor() {
        super('invoice');
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { items, so_id, date, due_date, customer_id, ...data } = req.body;

            const updateData: any = { ...data };

            if (date) updateData.date = new Date(date);
            if (due_date) updateData.due_date = new Date(due_date);

            if (customer_id !== undefined) {
                updateData.customer = customer_id
                    ? { connect: { id: customer_id } }
                    : { disconnect: true };
            }

            if (so_id !== undefined) {
                updateData.sales_order = so_id
                    ? { connect: { id: so_id } }
                    : { disconnect: true };
            }

            // Run invoice update + items replacement in a single transaction
            const result = await prisma.$transaction(async (tx) => {
                // Update the invoice header
                const invoice = await tx.invoice.update({
                    where: { id },
                    data: updateData,
                });

                // If items were sent, replace them atomically
                if (Array.isArray(items)) {
                    // Delete all existing items for this invoice
                    await tx.invoiceItem.deleteMany({ where: { invoice_id: id } });

                    // Create the new items
                    if (items.length > 0) {
                        await tx.invoiceItem.createMany({
                            data: items.map((item: any) => ({
                                invoice_id: id,
                                item_code: item.item_code || null,
                                description: item.description || '',
                                group_name: item.group_name || null,
                                quantity: Number(item.quantity) || 0,
                                uom: item.uom || 'EA',
                                unit_price: Number(item.unit_price) || 0,
                                total_price: Number(item.total_price) || 0,
                                do_section_id: item.do_section_id || null,
                            })),
                        });
                    }
                }

                // Return fresh data with items
                return tx.invoice.findUnique({
                    where: { id },
                    include: { customer: true, items: true },
                });
            });

            res.json(result);
        } catch (error: any) {
            console.error('Invoice Update Error:', error?.message || error);
            res.status(400).json({ error: 'Failed to update invoice', details: error?.message || String(error) });
        }
    }

    async getAll(req: Request, res: Response) {
        try {
            const { search } = req.query;
            const where: any = {};

            if (search) {
                where.invoice_number = {
                    contains: String(search),
                    mode: 'insensitive'
                };
            }

            if (req.query.customer_id) {
                where.customer_id = String(req.query.customer_id);
            }

            if (req.query.so_id) {
                where.so_id = String(req.query.so_id);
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
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoices', details: error });
        }
    }

    async getById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const item = await this.model.findUnique({
                where: { id },
                include: {
                    customer: true,
                    sales_order: true,
                    items: true,
                    payments: true,
                    delivery_sections: {
                        include: {
                            delivery_order: true
                        }
                    }
                }
            });
            if (!item) {
                res.status(404).json({ error: 'Invoice not found' });
                return;
            }
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch invoice', details: error });
        }
    }

    async create(req: Request, res: Response) {
        try {
            const { items, so_id, date, due_date, section_label, status, customer_id, requestor, ...data } = req.body;
            console.log('Invoice Create - req.body:', JSON.stringify(req.body));

            // Auto-generate invoice_number if not provided
            const invoice_number = data.invoice_number?.trim()
                ? data.invoice_number.trim()
                : `INV-${Date.now()}`;

            const invoiceData: any = {
                ...data,
                invoice_number,
                date: date ? new Date(date) : new Date(),
                ...(due_date ? { due_date: new Date(due_date) } : {}),
                ...(requestor ? { requestor } : {}),
                items: {
                    create: items || []
                }
            };

            // Only set customer when actually provided
            if (customer_id) {
                invoiceData.customer = { connect: { id: customer_id } };
            }

            // Add sales_order relation if so_id is provided
            if (so_id) {
                invoiceData.sales_order = { connect: { id: so_id } };
            }

            console.log('Invoice Create - invoiceData:', JSON.stringify(invoiceData, null, 2));

            const result = await prisma.invoice.create({
                data: invoiceData,
                include: {
                    items: true
                }
            });
            res.status(201).json(result);
        } catch (error: any) {
            console.error('Invoice Create Error:', error?.message || error);
            res.status(400).json({ error: 'Failed to create invoice', details: error?.message || String(error) });
        }
    }

    async addPayment(req: Request, res: Response) {
        try {
            const { invoiceId } = req.params;
            const payment = await prisma.invoicePayment.create({
                data: {
                    ...req.body,
                    invoice_id: invoiceId
                }
            });
            res.status(201).json(payment);
        } catch (error) {
            res.status(400).json({ error: 'Failed to add payment', details: error });
        }
    }

    async populateFromDOs(req: Request, res: Response) {
        try {
            const { invoiceId } = req.params;
            const { doIds } = req.body;

            if (!Array.isArray(doIds) || doIds.length === 0) {
                res.status(400).json({ error: 'doIds must be a non-empty array' });
                return;
            }

            // Create invoice delivery sections for each DO
            const sections = await Promise.all(
                doIds.map(async (doId, index) => {
                    // Get DO details
                    const deliveryOrder = await prisma.deliveryOrder.findUnique({
                        where: { id: doId },
                        include: {
                            items: true
                        }
                    });

                    if (!deliveryOrder) {
                        throw new Error(`Delivery Order ${doId} not found`);
                    }

                    // Create section
                    const section = await prisma.invoiceDeliverySection.create({
                        data: {
                            invoice_id: invoiceId,
                            do_id: doId,
                            section_number: index + 1,
                            section_label: deliveryOrder.subject || ''
                        }
                    });

                    // Create invoice items from DO items
                    if (deliveryOrder.items && deliveryOrder.items.length > 0) {
                        await Promise.all(
                            deliveryOrder.items.map(async (item) => {
                                // Lookup price from items master by item_code or description
                                let unitPrice = 0;
                                try {
                                    const masterItem = await prisma.item.findFirst({
                                        where: item.item_code
                                            ? { item_code: item.item_code }
                                            : { description: item.description || '' },
                                        select: { price: true }
                                    });
                                    if (masterItem?.price) {
                                        unitPrice = Number(masterItem.price);
                                    }
                                } catch (_) {
                                    // If lookup fails, keep price as 0
                                }
                                const qty = Number(item.quantity) || 0;
                                return prisma.invoiceItem.create({
                                    data: {
                                        invoice_id: invoiceId,
                                        do_section_id: section.id,
                                        item_code: item.item_code || '',
                                        description: item.description || '',
                                        quantity: item.quantity,
                                        uom: item.uom || 'EA',
                                        unit_price: unitPrice,
                                        total_price: unitPrice * qty,
                                        group_name: item.group_name || null
                                    }
                                });
                            })
                        );
                    }

                    return section;
                })
            );

            // Recalculate invoice totals based on actual item prices
            const allItems = await prisma.invoiceItem.findMany({
                where: { invoice_id: invoiceId }
            });
            const subtotal = allItems.reduce((sum, item) => sum + Number(item.total_price || 0), 0);
            // Fetch current invoice to get existing tax rate if any
            const currentInvoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, select: { tax: true, discount: true } });
            const discount = Number(currentInvoice?.discount || 0);
            const taxRate = 0.09; // 9% GST default
            const taxAmount = (subtotal - discount) * taxRate;
            const grandTotal = subtotal - discount + taxAmount;

            await prisma.invoice.update({
                where: { id: invoiceId },
                data: {
                    subtotal,
                    tax: taxAmount,
                    grand_total: grandTotal,
                    total_sections: sections.length
                }
            });

            res.status(201).json({ message: 'Invoice populated successfully', sections });
        } catch (error) {
            res.status(400).json({ error: 'Failed to populate invoice from DOs', details: error });
        }
    }
}
