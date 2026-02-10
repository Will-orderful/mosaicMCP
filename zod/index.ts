/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import { PoAckSchema } from './poAck.zod';
import { InvoiceSchema } from './invoice.zod';
import { PurchaseOrderSchema } from './po.zod';
import { ShipNoticeSchema } from './asn.zod';
import { WarehouseShippingOrderSchema } from './warehouseShippingOrder.zod';

/**
 * Custom JSON Schema keywords used by simplified schemas.
 * These are metadata-only keywords that are ignored during validation.
 */
export enum SimplifiedSchemaKeyword {
  Tags = 'orderful_tags',
  X12Codes = 'orderful_x12_codes',
  X12Path = 'orderful_x12_path',
  Note = 'orderful_note',
  EnumMeta = 'orderful_enum_meta',
}

export const simplifiedSchemasConfig = [
  {
    id: 'SIMPLIFIED_PO_ACKNOWLEDGMENT',
    name: 'Simplified Purchase Order Acknowledgment',
    description:
      'A simplified version of the purchase order acknowledgment document',
    compatibleTransactionTypes: ['855_PURCHASE_ORDER_ACKNOWLEDGMENT'],
    definition: z.toJSONSchema(PoAckSchema, { target: 'draft-07' }),
  },
  {
    id: 'SIMPLIFIED_PO',
    name: 'Simplified Purchase Order',
    description: 'A simplified version of the purchase order',
    compatibleTransactionTypes: ['850_PURCHASE_ORDER'],
    definition: z.toJSONSchema(PurchaseOrderSchema, { target: 'draft-07' }),
  },
  {
    id: 'SIMPLIFIED_ASN',
    name: 'Simplified Advance Ship Notice',
    description: 'A simplified version of the advance ship notice',
    compatibleTransactionTypes: ['856_SHIP_NOTICE_MANIFEST'],
    definition: z.toJSONSchema(ShipNoticeSchema, { target: 'draft-07' }),
  },
  {
    id: 'SIMPLIFIED_INVOICE',
    name: 'Simplified Invoice',
    description: 'A simplified version of the invoice',
    compatibleTransactionTypes: ['810_INVOICE'],
    definition: z.toJSONSchema(InvoiceSchema, { target: 'draft-07' }),
  },
  {
    id: 'SIMPLIFIED_WAREHOUSE_SHIPPING_ORDER',
    name: 'Simplified Warehouse Shipping Order',
    description: 'A simplified version of the warehouse shipping order (940)',
    compatibleTransactionTypes: ['940_WAREHOUSE_SHIPPING_ORDER'],
    definition: z.toJSONSchema(WarehouseShippingOrderSchema, {
      target: 'draft-07',
    }),
  },
];

export * from './simplifiedSchema.module';
export * from './repositories/transformationsTemplate.repository';
export * from './repositories/types';
