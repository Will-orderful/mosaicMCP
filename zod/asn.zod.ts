/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  CarrierWeightDetailsSchema,
  EquipmentDetailsSchema,
  FOBDetailsSchema,
  LineItemIdentifiersSchema,
  PartySchema,
  PhysicalDetailsSchema,
  ProductAttributeDetailsSchema,
  QuantitySchema,
  RoutingDetailsSchema,
  ServicePromotionAllowanceOrChargeSchema,
  SpecialHandlingDetailsSchema,
  SublineItemDetailsSchema,
  QuestionResponseDetailsSchema,
} from './shared.zod';

export const ReferenceDetailSchema = z.object({
  value: z.string().optional(),
  description: z.string().optional(),
});

/** YNQ Header - Yes/No Question with header-specific enum values.
 * Enums come from the YNQ01, 09, 10 and sometimes straight out of guideline notes.
 */
export const AssertionHeaderDetailsSchema = z.object({
  // YNQ10 - CONSIGNEEREQUIRED
  isConsigneeRequired: QuestionResponseDetailsSchema.optional(),
  // YNQ09 - DPS - Indicates a Direct Purchase Statement is available at the line item level
  isDirectPurchase: QuestionResponseDetailsSchema.optional().describe(
    JSON.stringify({
      description:
        'Indicates that the item was purchased directly from the manufacturer',
    }),
  ),
  // YNQ10 - HIGHPRIORITY
  isHighPriority: QuestionResponseDetailsSchema.optional(),
  // YNQ10 - INVENTORYORDER
  isInventoryOrder: QuestionResponseDetailsSchema.optional(),
  // YNQ10 - SIGREQUIRED
  isSignatureRequired: QuestionResponseDetailsSchema.optional(),
  // YNQ09 - TS, YNQ02 Guideline notes indicate DSCSA compliance
  isDSCSACompliant: QuestionResponseDetailsSchema.optional(),
});

/** YNQ Detail - Yes/No Question with detail-specific enum values */
export const AssertionItemDetailsSchema = z.object({
  // YNQ09 - DIR
  isDirectPurchase: QuestionResponseDetailsSchema.optional().describe(
    JSON.stringify({
      description:
        'Indicates that the item was purchased directly from the manufacturer',
    }),
  ),
  // YNQ09 - RDPS
  isDirectPurchaseStatementReceived:
    QuestionResponseDetailsSchema.optional().describe(
      JSON.stringify({
        description:
          'Indicates that a direct purchase statement has been received',
      }),
    ),
});

/** REF */
export const AsnReferencesSchema = z.object({
  /** REF01/02 with qualifier 'AO' */
  appointmentNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier 'BM'. Could be re-used for code 'UCB' VICS Bill of Lading Number */
  billOfLadingNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier 'LO' */
  loadPlanningNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier 'P8' */
  pickupReferenceNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier 'CN' */
  proNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier '2i' */
  trackingNumber: ReferenceDetailSchema.optional(),
  /** REF01/02 with qualifier in [IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional(),
});

/** PKG */
export const PalletTypeSchema = z.enum([
  'chep', // PKG04 '37'
  'iGps', // PKG04 '41'
  'peco', // PKG04 '47'
  'whiteWood', // PKG04 '52'
  'hardWood', // PAL01 '0'
  'aluminum', // PAL01 '1'
  'specifiedByDOT', // PAL01 '2'
  'metal', // PAL01 '3'
  'standard', // PAL01 '4'
  'steel', // PAL01 '5'
  'wood', // PAL01 '6'
  'slipsheet', // PAL01 '7'
  'softWood', // PAL01 '8'
]);

/** PAL15 */
export const PalletExchangeTypeSchema = z.enum([
  'noExchangeOrReturn', // 1
  'exchange', // 2
  'return', // 3
  'customerPurchase', // 4
  'thirdPartyExchange', // 5
]);

export const ItemSchema = z.object({
  purchaseOrderLineId: z.string().optional(),
  productIds: LineItemIdentifiersSchema,
  /** PID */
  productAttributes: ProductAttributeDetailsSchema.optional(),
  /** LIN - Any of the LIN id/qualifier pairs with qualifier 'LT' */
  lotNumber: z.string().optional(),
  /** SN1 - SN102/03 */
  quantityShipped: QuantitySchema.optional(),
  /** DTM - DTM01/02 with DTM01 '036' Expiration */
  expirationDate: z.string().date().optional(),
  /** Usually found in the LIN with CH qualifier */
  countryOfOrigin: z.string().optional(),
  /**
   * PO4 - outer and inner can be combined to a single PO4
   * dimensions should be defined from the outer when combining.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional(),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional(),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional(),
  /** YNQ loop */
  assertions: z.array(AssertionItemDetailsSchema).optional(),
});

export const CartonSchema = z.object({
  /** HL loop, HL03 'I' */
  items: z.array(ItemSchema),
  /** MAN - MAN01/02 with MAN01 value 'CP' Carrier-Assigned Package ID Number */
  trackingNumber: z.string().optional(),
  /** MAN - MAN01/02 with MAN01 value 'GM' EAN/UCC Serial Shipping Container Code */
  serialShippingId: z.string().optional(),
  /** PO4 */
  cartonPhysicalDetails: PhysicalDetailsSchema.optional(),
  /** TD4 */
  specialHandling: z.array(SpecialHandlingDetailsSchema).optional(),
});

/** HL Loop, Tare level */
export const PalletCommonSchema = z.object({
  /** PKG */
  palletType: PalletTypeSchema.optional(),
  /** MAN - MAN01/02 with MAN01 value 'CP' Carrier-Assigned Package ID Number */
  trackingNumber: z.string().optional(),
  /** MAN - MAN01/02 with MAN01 value 'GM' EAN/UCC Serial Shipping Container Code */
  serialShippingId: z.string().optional(),
  /** PAL02 */
  layersPerPallet: z.number().int().optional(),
  /** PAL03 */
  cartonsPerLayer: z.number().int().optional(),
  /** PAL15 */
  palletExchangeType: PalletExchangeTypeSchema.optional(),
  /** PO4, PAL */
  palletPhysicalDetails: PhysicalDetailsSchema.optional(),
});

/** HL Loop, Pack level - HL loop, HL03 'P' */
export const PalletSOTPISchema = PalletCommonSchema.extend({
  cartons: z.array(CartonSchema),
});

/** HL loop, HL03 'I' */
export const PalletSOTISchema = PalletCommonSchema.extend({
  items: z.array(ItemSchema),
});

/** HL Loop, Order level */
export const OrderCommonSchema = z.object({
  purchaseOrderNumber: z.string(), // PRF01
  releaseNumber: z.string().optional(),
  purchaseOrderDate: z.string().date().optional(),
  /** REF01/02 with qualifier 'CO' */
  customerOrderNumber: z.string().optional(),
  parties: z
    .object({
      /** Order Level Z7 or BY */
      markFor: PartySchema.optional(),
    })
    .optional(),
});

/** HL loop, HL03 'T' */
export const OrderSOTPISchema = OrderCommonSchema.extend({
  pallets: z.array(PalletSOTPISchema),
});

/** HL loop, HL03 'T' */
export const OrderSOTISchema = OrderCommonSchema.extend({
  pallets: z.array(PalletSOTISchema),
});

/** HL loop, HL03 'P' */
export const OrderSOPISchema = OrderCommonSchema.extend({
  cartons: z.array(CartonSchema),
});

export const OrdersSchema = z.union([
  z.array(OrderSOTPISchema),
  z.array(OrderSOTISchema),
  z.array(OrderSOPISchema),
]);

export const ShipNoticeSchema = z.object({
  /** BSN */
  purpose: z
    .enum([
      'original', // '00'
      'cancellation', // '01'
      'change', // ['02','03','04']
    ])
    .optional(),
  shipmentId: z.string(), // BSN02
  carrierDetails: z
    .object({
      /** TD1 */
      quantityAndWeight: z.array(CarrierWeightDetailsSchema).optional(),
      /** TD5 */
      routing: z.array(RoutingDetailsSchema).optional(),
      /** TD3 */
      equipment: EquipmentDetailsSchema.optional(),
      /** FOB */
      freeOnBoard: z.array(FOBDetailsSchema).optional(),
      /** TD4 */
      specialHandling: z.array(SpecialHandlingDetailsSchema).optional(),
    })
    .optional(),
  references: AsnReferencesSchema.optional(),
  /**
   * DTM
   *
   * Trading partners are primarily concerned with two things on a ship notice:
   *
   *  1. When will my item ship?
   *  2. When will my item be delivered?
   *
   * For each of these, there are a number of qualifiers that could potentially apply:
   *
   *  - for ship dates:
   *    - 011 Shipped (by far the most common)
   *    - 010 Requested Ship
   *    - 272 Exit Plant Date
   *    - 068 Current Schedule Ship
   *    - etc.
   *
   *  - for delivery dates:
   *    - 067 Current Schedule Delivery (most common)
   *    - 017 Estimated Delivery
   *    - 002 Delivery Requested
   *
   * For now we'll assume that we can just use 'shipDate' and 'deliveryDate' to accommodate all of the above,
   * unless there is an obvious need to differentiate further.
   */
  dates: z
    .object({
      shipDate: z.string().date().optional(), // 011
      deliveryDate: z.string().date().optional(), // 017, 067
    })
    .optional(),
  /** FOB */
  shippingPaymentTerms: z
    .enum([
      'prepaidBySeller', // FOB01 'PP' Prepaid (by Seller)
      'collect', // FOB01 'CC' Collect
    ])
    .optional(),
  /**
   * N1 loop
   *
   * Map from 850 when possible, especially 'shipTo'.
   */
  parties: z
    .object({
      /** Buyer company name (N1 segment, SF) */
      shipFrom: PartySchema.optional(),
      /** Ship-to location (N1 segment, ST) */
      shipTo: PartySchema.optional(),
      /** N1 segment, SU, VN */
      supplier: PartySchema.optional(),
    })
    .optional(),
  /** SAC loop */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  /** YNQ loop */
  assertions: AssertionHeaderDetailsSchema.optional(),
  /** HL loop, HL03 'O' */
  orders: OrdersSchema,
});

export type ShipNotice = z.infer<typeof ShipNoticeSchema>;
export type Item = z.infer<typeof ItemSchema>;
export type Carton = z.infer<typeof CartonSchema>;
export type PalletSOTPI = z.infer<typeof PalletSOTPISchema>;
export type PalletSOTI = z.infer<typeof PalletSOTISchema>;
export type OrderSOTPI = z.infer<typeof OrderSOTPISchema>;
export type OrderSOTI = z.infer<typeof OrderSOTISchema>;
export type OrderSOPI = z.infer<typeof OrderSOPISchema>;
export type Orders = z.infer<typeof OrdersSchema>;
export type AsnReferences = z.infer<typeof AsnReferencesSchema>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
