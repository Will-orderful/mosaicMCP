/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  FOBDetailsSchema,
  LineItemIdentifiersSchema,
  NoteDetailsSchema,
  PalletExchangeSchema,
  PartySchema,
  PhysicalDetailsSchema,
  ProductAttributeDetailsSchema,
  QuantitySchema,
  RoutingDetailsSchema,
  SpecialHandlingDetailsSchema,
  UnitLoadOptionSchema,
} from './shared.zod';
import { metaEnum } from './zod.utils';

// ============================================================================
// Enum Definitions with Descriptions
// ============================================================================

/** W05-01 Order status / transaction purpose */
export const OrderPurposeSchema = metaEnum(
  {
    original: {
      description: 'New warehouse shipping order',
      orderful_x12_codes: ['00'],
    },
    change: {
      description: 'Modification to a previously sent order',
      orderful_x12_codes: ['04'],
    },
    cancel: {
      description: 'Cancellation of a previously sent order',
      orderful_x12_codes: ['01'],
    },
  },
  {
    description: 'Intended purpose of the warehouse shipping order',
    orderful_x12_path: ['W05'],
    orderful_tags: ['core'],
  },
);

export const ReferenceDetailSchema = z
  .object({
    value: z.string().optional().meta({
      description: 'The reference identifier value',
    }),
    description: z.string().optional().meta({
      description: 'Additional description or context for the reference',
    }),
  })
  .meta({
    description: 'A reference number with optional description',
  });

export const WarehouseShippingOrderReferencesSchema = z
  .object({
    customerOrderNumber: ReferenceDetailSchema.optional().meta({
      description: 'Customer order number for cross-referencing',
      orderful_tags: ['context'],
    }),
    departmentNumber: ReferenceDetailSchema.optional().meta({
      description: 'Department number for routing or allocation',
      orderful_tags: ['context'],
    }),
    billOfLadingNumber: ReferenceDetailSchema.optional().meta({
      description: 'Bill of lading number for the shipment',
      orderful_tags: ['context'],
    }),
  })
  .meta({
    description: 'Reference numbers for cross-referencing related documents',
    orderful_tags: ['context'],
  });

export const WarehouseShippingOrderDatesSchema = z
  .object({
    requestedShipDate: z
      .string()
      .date()
      .optional()
      .meta({
        description: 'Requested date for the warehouse to ship the order',
        orderful_tags: ['core'],
      }),
    earliestShipDate: z
      .string()
      .date()
      .optional()
      .meta({
        description: 'Earliest acceptable ship date (do not ship before)',
        orderful_tags: ['core'],
      }),
    latestShipDate: z
      .string()
      .date()
      .optional()
      .meta({
        description: 'Latest acceptable ship date (must ship by)',
        orderful_tags: ['core'],
      }),
    requestedDeliveryDate: z
      .string()
      .date()
      .optional()
      .meta({
        description: 'Requested delivery date at the destination',
        orderful_tags: ['core'],
      }),
  })
  .meta({
    description: 'Key dates for the shipping order',
    orderful_tags: ['core'],
  });

export const WarehouseShippingOrderNotesSchema = z
  .object({
    general: NoteDetailsSchema.optional().meta({
      description: 'Generic notes or standard legal agreements',
    }),
    packingInstructions: NoteDetailsSchema.optional().meta({
      description: 'Instructions for how to pack the shipment',
    }),
    shippingInstructions: NoteDetailsSchema.optional().meta({
      description: 'Instructions for how to ship (carrier, handling, delivery)',
    }),
    packingSlipMessage: NoteDetailsSchema.optional().meta({
      description: 'Message to appear on the packing slip',
    }),
  })
  .meta({
    description: 'Notes and special instructions for the warehouse',
  });

export const WarehouseShippingOrderLineItemSchema = z
  .object({
    lineNumber: z
      .string()
      .optional()
      .meta({
        description: 'Line item sequence number on this document',
        orderful_tags: ['core'],
      }),
    purchaseOrderLineId: z
      .string()
      .optional()
      .meta({
        description:
          'Line identifier from the originating purchase order (not necessarily the same as lineNumber)',
        orderful_tags: ['core', 'context'],
      }),
    quantity: QuantitySchema.optional().meta({
      description: 'Quantity to ship',
      orderful_tags: ['core'],
    }),
    productIds: LineItemIdentifiersSchema.optional().meta({
      description:
        'Product identification codes (UPC, SKU, vendor item number, etc.)',
      orderful_tags: ['core', 'context'],
    }),
    productAttributes: ProductAttributeDetailsSchema.optional().meta({
      description:
        'Product characteristics and description (colour, size, material, etc.)',
      orderful_tags: ['core', 'context'],
    }),
    outerPack: PhysicalDetailsSchema.optional().meta({
      description:
        'Physical details for the outer packaging (case/carton level)',
      orderful_tags: ['core'],
    }),
    innerPack: PhysicalDetailsSchema.optional().meta({
      description: 'Physical details for the inner packaging',
      orderful_tags: ['core'],
    }),
    lotNumber: z.string().optional().meta({
      description: 'Lot or batch number for the product',
    }),
    freightClassCode: z
      .string()
      .optional()
      .meta({
        description:
          'NMFC freight class code for LTL shipping rate calculation (e.g., "50", "70", "100")',
        orderful_tags: ['core'],
      }),
    standardTransportationCommodityCode: z.string().optional().meta({
      description:
        'Standard Transportation Commodity Code for rail/intermodal freight classification (7-digit)',
    }),
    unitCostPrice: z
      .string()
      .optional()
      .meta({
        description:
          'Unit cost/price for inventory valuation or declared value (e.g., insurance, customs)',
        orderful_tags: ['core', 'context'],
      }),
  })
  .meta({
    description: 'A line item to be shipped from the warehouse',
    orderful_tags: ['core'],
  });

/**
 * Simplified WarehouseShippingOrder schema representing the EDI 940 document
 */
export const WarehouseShippingOrderSchema = z
  .object({
    purpose: OrderPurposeSchema.meta({
      description: 'Intended purpose of the warehouse shipping order',
      orderful_tags: ['core'],
    }),
    supplierOrderNumber: z.string().meta({
      description:
        "Depositor's unique identifier for this warehouse shipping order",
      orderful_tags: ['core'],
    }),
    purchaseOrderNumber: z
      .string()
      .optional()
      .meta({
        description: 'The originating purchase order number',
        orderful_tags: ['core', 'context'],
      }),
    shipmentSequenceNumber: z
      .string()
      .optional()
      .meta({
        description:
          'Sequence number when a single purchase order is fulfilled via multiple shipments (e.g., 1 of 3)',
        orderful_tags: ['core'],
      }),
    parties: z
      .object({
        shipTo: PartySchema.optional().meta({
          description: 'Ship-to location - where the goods should be delivered',
          orderful_tags: ['core', 'context'],
        }),
        shipFrom: PartySchema.optional().meta({
          description:
            'Warehouse/ship-from location - where the goods are shipped from',
          orderful_tags: ['context'],
        }),
        billTo: PartySchema.optional().meta({
          description: 'Bill-to party for freight charges',
          orderful_tags: ['context'],
        }),
        buyer: PartySchema.optional().meta({
          description: 'Buying party who placed the order',
          orderful_tags: ['context'],
        }),
      })
      .optional()
      .meta({
        description: 'Parties involved in the shipping order',
        orderful_tags: ['core', 'context'],
      }),
    notes: WarehouseShippingOrderNotesSchema.optional().meta({
      description: 'Notes and special instructions for the warehouse',
      orderful_tags: ['core'],
    }),
    references: WarehouseShippingOrderReferencesSchema.optional().meta({
      description: 'Reference numbers for cross-referencing related documents',
      orderful_tags: ['core', 'context'],
    }),
    dates: WarehouseShippingOrderDatesSchema.optional().meta({
      description: 'Key dates for the shipping order',
      orderful_tags: ['core'],
    }),
    carrierDetails: z
      .object({
        routing: z
          .array(RoutingDetailsSchema)
          .optional()
          .meta({
            description: 'Carrier routing instructions',
            orderful_tags: ['core'],
          }),
        freeOnBoard: z
          .array(FOBDetailsSchema)
          .optional()
          .meta({
            description: 'F.O.B. and payment terms',
            orderful_tags: ['core'],
          }),
        specialHandling: z.array(SpecialHandlingDetailsSchema).optional().meta({
          description:
            'Special handling requirements (hazmat, temperature, etc.)',
        }),
        palletExchangeType: PalletExchangeSchema.optional().meta({
          description: 'Pallet exchange or return arrangement',
        }),
        unitLoadOption: UnitLoadOptionSchema.optional().meta({
          description:
            'How the shipment is arranged for loading/unloading (determines equipment needed)',
        }),
      })
      .optional()
      .meta({
        description: 'Carrier and shipping details',
        orderful_tags: ['core'],
      }),
    lineItems: z
      .array(WarehouseShippingOrderLineItemSchema)
      .optional()
      .meta({
        description: 'Line items to be shipped from the warehouse',
        orderful_tags: ['core'],
      }),
  })
  .meta({
    description:
      'A Warehouse Shipping Order (940) instructs a warehouse to ship goods to a specified destination',
  });

export type WarehouseShippingOrder = z.infer<
  typeof WarehouseShippingOrderSchema
>;
export type WarehouseShippingOrderLineItem = z.infer<
  typeof WarehouseShippingOrderLineItemSchema
>;
export type WarehouseShippingOrderReferences = z.infer<
  typeof WarehouseShippingOrderReferencesSchema
>;
export type WarehouseShippingOrderDates = z.infer<
  typeof WarehouseShippingOrderDatesSchema
>;
export type WarehouseShippingOrderNotes = z.infer<
  typeof WarehouseShippingOrderNotesSchema
>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
