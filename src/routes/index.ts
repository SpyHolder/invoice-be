import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { CompanyController } from '../controllers/CompanyController';
import { TermCategoryController } from '../controllers/TermCategoryController';
import { QuotationTermController } from '../controllers/QuotationTermController';
import { DashboardController } from '../controllers/DashboardController';
import { PartnerController } from '../controllers/PartnerController';
import { ItemController } from '../controllers/ItemController';
import { QuotationController } from '../controllers/QuotationController';
import { SalesOrderController } from '../controllers/SalesOrderController';
import { DeliveryOrderController } from '../controllers/DeliveryOrderController';
import { InvoiceController } from '../controllers/InvoiceController';
import { PurchaseOrderController } from '../controllers/PurchaseOrderController';
import { InvoiceDeliverySectionController } from '../controllers/InvoiceDeliverySectionController';
import { DeliveryOrderItemController } from '../controllers/DeliveryOrderItemController';
import { SalesOrderItemController } from '../controllers/SalesOrderItemController';
import { InvoiceItemController } from '../controllers/InvoiceItemController';
import { PurchaseOrderItemController } from '../controllers/PurchaseOrderItemController';
import { POSelectedTermController } from '../controllers/POSelectedTermController';
import { POAddressController } from '../controllers/POAddressController';

const router = Router();

// Controllers
const authController = new AuthController();
const partnerController = new PartnerController();
const itemController = new ItemController();
const quotationController = new QuotationController();
const salesOrderController = new SalesOrderController();
const deliveryOrderController = new DeliveryOrderController();
const invoiceController = new InvoiceController();
const purchaseOrderController = new PurchaseOrderController();
const companyController = new CompanyController();
const termCategoryController = new TermCategoryController();
const quotationTermController = new QuotationTermController();
const dashboardController = new DashboardController();
const invoiceDeliverySectionController = new InvoiceDeliverySectionController();
const deliveryOrderItemController = new DeliveryOrderItemController();
const salesOrderItemController = new SalesOrderItemController();
const invoiceItemController = new InvoiceItemController();
const purchaseOrderItemController = new PurchaseOrderItemController();
const poSelectedTermController = new POSelectedTermController();
const poAddressController = new POAddressController();

// Routes

// Auth
router.post('/auth/register', (req, res) => authController.register(req, res));
router.get('/auth/verify', (req, res) => authController.verifyEmail(req, res));
router.post('/auth/login', (req, res) => authController.login(req, res));
router.get('/auth/me', (req, res) => authController.me(req, res));

// Dashboard
router.get('/dashboard/stats', (req, res) => dashboardController.getStats(req, res));

router.get('/company', (req, res) => companyController.get(req, res));

// Companies
router.get('/companies', (req, res) => companyController.getAll(req, res));
router.get('/companies/:id', (req, res) => companyController.getById(req, res));
router.post('/companies', (req, res) => companyController.create(req, res));
router.put('/companies/:id', (req, res) => companyController.update(req, res));
router.delete('/companies/:id', (req, res) => companyController.delete(req, res));

// Term Categories
router.get('/term-categories', (req, res) => termCategoryController.getAll(req, res));
router.get('/term-categories/:id', (req, res) => termCategoryController.getById(req, res));
router.post('/term-categories', (req, res) => termCategoryController.create(req, res));
router.put('/term-categories/:id', (req, res) => termCategoryController.update(req, res));
router.delete('/term-categories/:id', (req, res) => termCategoryController.delete(req, res));

// Quotation Terms
router.get('/quotation-terms', (req, res) => quotationTermController.getAll(req, res));
router.get('/quotation-terms/:id', (req, res) => quotationTermController.getById(req, res));
router.post('/quotation-terms', (req, res) => quotationTermController.create(req, res));
router.put('/quotation-terms/:id', (req, res) => quotationTermController.update(req, res));
router.delete('/quotation-terms/:id', (req, res) => quotationTermController.delete(req, res));

// Partners (Customers & Vendors)
router.get('/partners', (req, res) => partnerController.getAll(req, res));
router.get('/partners/:id', (req, res) => partnerController.getById(req, res));
router.post('/partners', (req, res) => partnerController.create(req, res));
router.put('/partners/:id', (req, res) => partnerController.update(req, res));
router.delete('/partners/:id', (req, res) => partnerController.delete(req, res));

// Items
router.get('/items', (req, res) => itemController.getAll(req, res));
router.get('/items/:id', (req, res) => itemController.getById(req, res));
router.post('/items', (req, res) => itemController.create(req, res));
router.put('/items/:id', (req, res) => itemController.update(req, res));
router.delete('/items/:id', (req, res) => itemController.delete(req, res));

// Quotations
router.get('/quotations', (req, res) => quotationController.getAll(req, res));
router.get('/quotations/:id', (req, res) => quotationController.getById(req, res));
router.post('/quotations', (req, res) => quotationController.create(req, res));
router.put('/quotations/:id', (req, res) => quotationController.update(req, res));
router.delete('/quotations/:id', (req, res) => quotationController.delete(req, res));

// Sales Orders
router.get('/sales-orders', (req, res) => salesOrderController.getAll(req, res));
router.get('/sales-orders/:id', (req, res) => salesOrderController.getById(req, res));
router.post('/sales-orders', (req, res) => salesOrderController.create(req, res));
router.put('/sales-orders/:id', (req, res) => salesOrderController.update(req, res));
router.delete('/sales-orders/:id', (req, res) => salesOrderController.delete(req, res));

// Delivery Orders
router.get('/delivery-orders', (req, res) => deliveryOrderController.getAll(req, res));
router.get('/delivery-orders/:id', (req, res) => deliveryOrderController.getById(req, res));
router.post('/delivery-orders', (req, res) => deliveryOrderController.create(req, res));
router.put('/delivery-orders/:id', (req, res) => deliveryOrderController.update(req, res));
router.delete('/delivery-orders/:id', (req, res) => deliveryOrderController.delete(req, res));

// Invoices
router.get('/invoices', (req, res) => invoiceController.getAll(req, res));
router.get('/invoices/:id', (req, res) => invoiceController.getById(req, res));
router.post('/invoices', (req, res) => invoiceController.create(req, res));
router.put('/invoices/:id', (req, res) => invoiceController.update(req, res));
router.delete('/invoices/:id', (req, res) => invoiceController.delete(req, res));
router.post('/invoices/:invoiceId/payments', (req, res) => invoiceController.addPayment(req, res));

// Purchase Orders
router.get('/purchase-orders', (req, res) => purchaseOrderController.getAll(req, res));
router.get('/purchase-orders/:id', (req, res) => purchaseOrderController.getById(req, res));
router.post('/purchase-orders', (req, res) => purchaseOrderController.create(req, res));
router.put('/purchase-orders/:id', (req, res) => purchaseOrderController.update(req, res));
router.delete('/purchase-orders/:id', (req, res) => purchaseOrderController.delete(req, res));

// Invoice Delivery Sections
router.get('/invoice-delivery-sections', (req, res) => invoiceDeliverySectionController.getAll(req, res));
router.get('/invoice-delivery-sections/:id', (req, res) => invoiceDeliverySectionController.getById(req, res));
router.post('/invoice-delivery-sections', (req, res) => invoiceDeliverySectionController.create(req, res));
router.put('/invoice-delivery-sections/:id', (req, res) => invoiceDeliverySectionController.update(req, res));
router.delete('/invoice-delivery-sections/:id', (req, res) => invoiceDeliverySectionController.delete(req, res));

// Delivery Order Items
router.get('/delivery-order-items', (req, res) => deliveryOrderItemController.getAll(req, res));
router.get('/delivery-order-items/:id', (req, res) => deliveryOrderItemController.getById(req, res));
router.post('/delivery-order-items', (req, res) => deliveryOrderItemController.create(req, res));
router.put('/delivery-order-items/:id', (req, res) => deliveryOrderItemController.update(req, res));
router.delete('/delivery-order-items/:id', (req, res) => deliveryOrderItemController.delete(req, res));

// Sales Order Items
router.get('/sales-order-items', (req, res) => salesOrderItemController.getAll(req, res));
router.get('/sales-order-items/:id', (req, res) => salesOrderItemController.getById(req, res));
router.post('/sales-order-items', (req, res) => salesOrderItemController.create(req, res));
router.put('/sales-order-items/:id', (req, res) => salesOrderItemController.update(req, res));
router.delete('/sales-order-items/:id', (req, res) => salesOrderItemController.delete(req, res));

// Invoice Items
router.get('/invoice-items', (req, res) => invoiceItemController.getAll(req, res));
router.get('/invoice-items/:id', (req, res) => invoiceItemController.getById(req, res));
router.post('/invoice-items', (req, res) => invoiceItemController.create(req, res));
router.put('/invoice-items/:id', (req, res) => invoiceItemController.update(req, res));
router.delete('/invoice-items/:id', (req, res) => invoiceItemController.delete(req, res));

// Purchase Order Items
router.get('/purchase-order-items', (req, res) => purchaseOrderItemController.getAll(req, res));
router.get('/purchase-order-items/:id', (req, res) => purchaseOrderItemController.getById(req, res));
router.post('/purchase-order-items', (req, res) => purchaseOrderItemController.create(req, res));
router.put('/purchase-order-items/:id', (req, res) => purchaseOrderItemController.update(req, res));
router.delete('/purchase-order-items/:id', (req, res) => purchaseOrderItemController.delete(req, res));
router.delete('/purchase-order-items', (req, res) => purchaseOrderItemController.delete(req, res));

// PO Selected Terms
router.get('/po-selected-terms', (req, res) => poSelectedTermController.getAll(req, res));
router.get('/po-selected-terms/:id', (req, res) => poSelectedTermController.getById(req, res));
router.post('/po-selected-terms', (req, res) => poSelectedTermController.create(req, res));
router.put('/po-selected-terms/:id', (req, res) => poSelectedTermController.update(req, res));
router.delete('/po-selected-terms/:id', (req, res) => poSelectedTermController.delete(req, res));
router.delete('/po-selected-terms', (req, res) => poSelectedTermController.delete(req, res));

// Invoice special routes
router.post('/invoices/:invoiceId/populate-from-dos', (req, res) => invoiceController.populateFromDOs(req, res));

// PO Addresses (Master Data)
router.get('/po-addresses', (req, res) => poAddressController.getAll(req, res));
router.get('/po-addresses/:id', (req, res) => poAddressController.getById(req, res));
router.post('/po-addresses', (req, res) => poAddressController.create(req, res));
router.put('/po-addresses/:id', (req, res) => poAddressController.update(req, res));
router.delete('/po-addresses/:id', (req, res) => poAddressController.delete(req, res));


export default router;
