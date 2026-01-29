/*!
 * Copyright © Orderful Inc.
 */

import { jsonDescription, zodToJsonSchema } from 'zod-to-json-schema';
import { PoAckSchema } from './poAck.zod';
import { InvoiceSchema } from './invoice.zod';
import { PurchaseOrderSchema } from './po.zod';
import { ShipNoticeSchema } from './asn.zod';

/**
 * Custom JSON Schema keywords used by simplified schemas.
 * These are metadata-only keywords that are ignored during validation.
 */
export enum SimplifiedSchemaKeyword {
  Tags = 'orderful_tags',
}

export const simplifiedSchemasConfig = [
  {
    id: 'SIMPLIFIED_PO_ACKNOWLEDGMENT',
    name: 'Simplified Purchase Order Acknowledgment',
    description:
      'A simplified version of the purchase order acknowledgment document',
    compatibleTransactionTypes: ['855_PURCHASE_ORDER_ACKNOWLEDGMENT'],
    definition: zodToJsonSchema(PoAckSchema, {
      name: 'PurchaseOrderAcknowledgmentSchema',
      postProcess: jsonDescription,
    }),
  },
  {
    id: 'SIMPLIFIED_PO',
    name: 'Simplified Purchase Order',
    description: 'A simplified version of the purchase order',
    compatibleTransactionTypes: ['850_PURCHASE_ORDER'],
    definition: zodToJsonSchema(PurchaseOrderSchema, {
      name: 'PurchaseOrderSchema',
      postProcess: jsonDescription,
    }),
  },
  {
    id: 'SIMPLIFIED_ASN',
    name: 'Simplified Advance Ship Notice',
    description: 'A simplified version of the advance ship notice',
    compatibleTransactionTypes: ['856_SHIP_NOTICE_MANIFEST'],
    definition: zodToJsonSchema(ShipNoticeSchema, {
      name: 'AdvanceShipNoticeSchema',
      postProcess: jsonDescription,
    }),
  },
  {
    id: 'SIMPLIFIED_INVOICE',
    name: 'Simplified Invoice',
    description: 'A simplified version of the invoice',
    compatibleTransactionTypes: ['810_INVOICE'],
    definition: zodToJsonSchema(InvoiceSchema, {
      name: 'InvoiceSchema',
      postProcess: jsonDescription,
    }),
  },
];

export * from './simplifiedSchema.module';
export * from './repositories/transformationsTemplate.repository';
export * from './repositories/types';
