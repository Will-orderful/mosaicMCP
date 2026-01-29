/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  LineItemIdentifiersSchema,
  NoteDetailsSchema,
  PartySchema,
  PaymentTermsSchema,
  ProductAttributeDetailsSchema,
  QuantitySchema,
} from './shared.zod';

/**
 * Some trading partners - e.g. Target and Walmart - require an internal code value to be sent along with rejected items.
 * We'll have to map these enums to a trading partner's specific list.
 */
export const AcknowledgmentStatusReasonCodeSchema = z
  .enum([
    'discontinued',
    'invalidAddress',
    'invalidBillToCode',
    'invalidItemNumber',
    'invalidPrice',
    'invalidItemQuantity',
    'invalidShipFrom',
    'invalidShipMethod', // Carrier, service level etc
    /** Any Invalid ship to field could indicate invalidAddress but granular is required for Amazon */
    'invalidShipToName',
    'invalidShipToAddress1',
    'invalidShipToAddress2',
    'invalidShipToCity',
    'invalidShipToStateOrProvince',
    'invalidShipToPostalCode',
    'invalidShipToCountry',
    'itemRecall',
    'itemSetupIssue',
    /**
     * For Target, mainlandOnly items only ship to the 48 states that are connected
     * to each other on the mainland of the U.S
     */
    'mainlandOnly',
    'missingLineItemId',
    'missingOrderId',
    'missingShipId',
    'naturalDisaster',
    'outOfStock', // unavailable
    'seasonalOrEndOfLife',
    'shippingInFull',
    'systemIssue',
    'taxNexusIssue',
    'transportationIssuePrepaid',
    'transportationIssueCollect',
    /** Cannot ship to PO Box etc. Different from invalid address */
    'undeliverableAddress',
    'weather',
  ])
  .describe(
    JSON.stringify({
      description:
        'Reason code explaining why an item was rejected or backordered',
    }),
  );

export const PurchaseOrderAckDatesSchema = z.object({
  purchaseOrderDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Date the purchase order was issued (x12 850: BEG05)',
        orderful_tags: ['context'],
      }),
    ),
  estimatedDeliveryDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Estimated date of delivery to the buyer',
      }),
    ), // 017, 067
  requestedPickupDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Requested date for pickup by carrier' }),
    ), // 118
  scheduledShipDate: z
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Scheduled date for shipment' })), // 068
});

/** ACK loop - Accepted action */
export const AcceptedActionSchema = z.object({
  /** ACK01 'IA', 'DR', 'IP', 'IQ', IS */
  status: z
    .literal('accepted')
    .describe(
      JSON.stringify({ description: 'Indicates the line item is accepted' }),
    ),
  /** REF or N9-MSG/MTX - Can map the status reason as the N903 if no description is sent */
  statusNote: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Additional notes or comments about the acceptance',
    }),
  ),
  /** ACK02/ACK03 */
  quantity: QuantitySchema.optional().describe(
    JSON.stringify({ description: 'Quantity being accepted' }),
  ),
  /** Date with qualifier '068', '010', '080', '083' (e.g. DTM03/DTM02) */
  scheduledShipDate: z
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Scheduled date for shipment' })),
  /** Date with qualifier '067' or '017' (e.g. DTM03/DTM02) */
  estimatedDeliveryDate: z
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Estimated date of delivery' })),
  /** PO104 - Required for price changes */
  unitCostPrice: z
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Unit price, required when price differs from the order',
      }),
    ),
  /**
   * ACK01 = 'IS - Usually, the vendorItemNumber or GTIN items would get mapped
   * to either the PO1 or possibly in the N9-MSG/MTX
   */
  substitutedItem: z
    .object({
      productIds: LineItemIdentifiersSchema.describe(
        JSON.stringify({
          description: 'Product identifiers for the substituted item',
        }),
      ),
    })
    .optional()
    .describe(
      JSON.stringify({
        description: 'Details of a substitute item being shipped instead',
      }),
    ),
});

/** ACK loop - Rejected action */
export const RejectedActionSchema = z.object({
  /** ACK01 'IR', 'R2' or 'ID' */
  status: z
    .literal('rejected')
    .describe(
      JSON.stringify({ description: 'Indicates the line item is rejected' }),
    ),
  /** Could be various sources. For Walmart, REF02 with REF01 qualifier 'TD' Reason for change */
  statusReasonCode: AcknowledgmentStatusReasonCodeSchema.optional().describe(
    JSON.stringify({
      description: 'Reason code explaining why the item was rejected',
    }),
  ),
  /** REF or N9-MSG/MTX - Can map the status reason as the N903 if no description is sent */
  statusNote: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Additional notes or comments about the rejection',
    }),
  ),
  /** ACK02/ACK03 */
  quantity: QuantitySchema.optional().describe(
    JSON.stringify({ description: 'Quantity being rejected' }),
  ),
});

/** ACK loop - Backordered action */
export const BackorderedActionSchema = z.object({
  /** ACK01 'IB' */
  status: z
    .literal('backordered')
    .describe(
      JSON.stringify({ description: 'Indicates the line item is backordered' }),
    ),
  /** Could be various sources. For Walmart, REF02 with REF01 qualifier 'TD' Reason for change */
  statusReasonCode: AcknowledgmentStatusReasonCodeSchema.optional().describe(
    JSON.stringify({
      description: 'Reason code explaining why the item is backordered',
    }),
  ),
  /** REF or N9-MSG/MTX - Can map the status reason as the N903 if no description is sent */
  statusNote: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Additional notes or comments about the backorder',
    }),
  ),
  /** ACK02/ACK03 */
  quantity: QuantitySchema.optional().describe(
    JSON.stringify({ description: 'Quantity being backordered' }),
  ),
  /** Date with qualifier '068', '010', '080', '083' (e.g. DTM03/DTM02) */
  scheduledShipDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Scheduled date for shipment of backordered items',
      }),
    ),
  /** Date with qualifier '067' or '017' (e.g. DTM03/DTM02) */
  estimatedDeliveryDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Estimated delivery date for backordered items',
      }),
    ),
});

/** ACK loop - Discriminated union based on status */
export const ActionSchema = z.discriminatedUnion('status', [
  AcceptedActionSchema,
  RejectedActionSchema,
  BackorderedActionSchema,
]);

/** PO1 loop */
export const LineItemSchema = z.object({
  purchaseOrderLineId: z // PO101
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Line item identifier from the original purchase order',
      }),
    ),
  productIds: LineItemIdentifiersSchema.describe(
    JSON.stringify({
      description:
        'Product identification codes such as UPC, SKU, or vendor item number',
    }),
  ),
  /** PID */
  productAttributes: ProductAttributeDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Product attributes such as color, size, and description',
    }),
  ),
  /** ACK loop */
  actions: z.array(ActionSchema).describe(
    JSON.stringify({
      description:
        'Actions taken on this line item (accepted, rejected, or backordered)',
    }),
  ),
});

/**
 * BAK
 *
 * BAK01 is always required, but based on the guidelines looked at so far
 * can be hard-coded or derived in the JSONata.
 */
export const PoAckSchema = z.object({
  purchaseOrderNumber: z.string().describe(
    // BAK03
    JSON.stringify({
      description: 'Purchase order number being acknowledged',
    }),
  ),
  /**
   * BAK02 has a lot of possible values under the X12 specification, but most of them boil
   * down to the PO either being accepted or rejected. The more granular variations aren't
   * really necessary, e.g.:
   *
   * - if one or more items is changed or rejected, and the guideline specifies code
   *   AE Acknowledge - with exception detail only, then filter out items accepted without changes
   * - if all items are accepted without changes, and the guideline allows code
   *   AK Acknowledge - no detail or change, then don't send the line items array
   * - if the guideline allows codes AC, AD, then use status 'accepted' in the payload and figure
   *   out the appropriate code based on whether there are changes to any line items
   */
  status: z.enum(['accepted', 'rejected']).describe(
    // BAK02
    JSON.stringify({
      description:
        'Overall status of the purchase order acknowledgment (accepted or rejected)',
    }),
  ),
  /** Could be various sources. For Walmart, REF02 with REF01 qualifier 'TD' Reason for change */
  statusReasonCode: AcknowledgmentStatusReasonCodeSchema.optional().describe(
    JSON.stringify({
      description:
        'Reason code explaining why the order was rejected, if applicable',
    }),
  ),
  /** REF or N9-MSG/MTX - Can map the status reason as the N903 if no description is sent */
  statusNote: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Additional notes or comments about the acknowledgment',
    }),
  ),
  dates: PurchaseOrderAckDatesSchema.optional().describe(
    JSON.stringify({
      description:
        'Important dates such as scheduled ship date and estimated delivery date',
    }),
  ),
  parties: z
    .object({
      /** N1 segment, SF */
      shipFrom: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Ship-from location where goods will originate',
        }),
      ),
      /** N1 segment, SU, VN - May be used for supplier contact info */
      supplier: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Supplier or vendor fulfilling the order',
        }),
      ),
    })
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Parties involved in the acknowledgment. Includes contact information where available.',
      }),
    ),
  termsOfSale: PaymentTermsSchema.optional().describe(
    JSON.stringify({
      description: 'Payment terms and conditions',
    }),
  ),
  /** PO1 loop */
  lineItems: z
    .array(LineItemSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Line items with their acknowledgment status and details',
      }),
    ),
});

export type SimplifiedPoAck = z.infer<typeof PoAckSchema>;
export type LineItem = z.infer<typeof LineItemSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type AcceptedAction = z.infer<typeof AcceptedActionSchema>;
export type RejectedAction = z.infer<typeof RejectedActionSchema>;
export type BackorderedAction = z.infer<typeof BackorderedActionSchema>;
export type PurchaseOrderAckDates = z.infer<typeof PurchaseOrderAckDatesSchema>;
export type AcknowledgmentStatusReasonCode = z.infer<
  typeof AcknowledgmentStatusReasonCodeSchema
>;
