import { Request, Response } from 'express';
import { BaseController } from './BaseController';

export class TermCategoryController extends BaseController {
    constructor() {
        super('termCategory');
    }

    // Override delete to check for usage? 
    // The frontend checks properly, but backend should too ideally.
    // For now, standard delete will fail if foreign key constraints exist (which they do).
}
