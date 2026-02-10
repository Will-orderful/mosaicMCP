/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  CarrierWeightDetailsSchema,
  EquipmentDetailsSchema,
  FOBDetailsSchema,
  LineItemIdentifiersSchema,
  PalletExchangeSchema,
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
  value: z
    .string()
    .optional()
    .meta({ description: 'The reference identifier value' }),
  description: z.string().optional().meta({
    description: 'Additional description or context for the reference',
  }),
});

/** YNQ Header - Yes/No Question with header-specific enum values.
 * Enums come from the YNQ01, 09, 10 and sometimes straight out of guideline notes.
 */
export const AssertionHeaderDetailsSchema = z.object({
  // YNQ10 - CONSIGNEEREQUIRED
  isConsigneeRequired: QuestionResponseDetailsSchema.optional(),
  // YNQ09 - DPS - Indicates a Direct Purchase Statement is available at the line item level
  isDirectPurchase: QuestionResponseDetailsSchema.optional().meta({
    description:
      'Indicates that the item was purchased directly from the manufacturer',
  }),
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
  isDirectPurchase: QuestionResponseDetailsSchema.optional().meta({
    description:
      'Indicates that the item was purchased directly from the manufacturer',
  }),
  // YNQ09 - RDPS
  isDirectPurchaseStatementReceived:
    QuestionResponseDetailsSchema.optional().meta({
      description:
        'Indicates that a direct purchase statement has been received',
    }),
});

/** REF */
export const AsnReferencesSchema = z.object({
  /** REF01/02 with qualifier 'AO' */
  appointmentNumber: ReferenceDetailSchema.optional().meta({
    description: 'Delivery appointment number',
  }),
  /** REF01/02 with qualifier 'BM'. Could be re-used for code 'UCB' VICS Bill of Lading Number */
  billOfLadingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Bill of lading number for the shipment',
  }),
  /** REF01/02 with qualifier 'LO' */
  loadPlanningNumber: ReferenceDetailSchema.optional().meta({
    description: 'Load planning or load ID number',
  }),
  /** REF01/02 with qualifier 'P8' */
  pickupReferenceNumber: ReferenceDetailSchema.optional().meta({
    description: 'Pickup reference number',
  }),
  /** REF01/02 with qualifier 'CN' */
  proNumber: ReferenceDetailSchema.optional().meta({
    description: 'Progressive or PRO number from the carrier',
  }),
  /** REF01/02 with qualifier '2i' */
  trackingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Shipment tracking number',
  }),
  /** REF01/02 with qualifier in [IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional().meta({
    description: 'Vendor or supplier identifier',
  }),
});

/** PKG */
export const PalletTypeSchema = z
  .enum([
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
  ])
  .meta({ description: 'Type of pallet used for the shipment' });

/** REF - Item-level references for industrial materials */
export const ItemReferencesSchema = z.object({
  /** REF01/02 with qualifier 'BM' */
  billOfMaterial: ReferenceDetailSchema.optional().meta({
    description: 'Bill of materials reference for the item',
  }),
  /** REF01/02 with qualifier 'HT' */
  heatCode: ReferenceDetailSchema.optional().meta({
    description: 'Steel mill heat number for traceability',
  }),
  /** REF01/02 with qualifier 'SN' */
  barCode: ReferenceDetailSchema.optional().meta({
    description: 'Barcode identifier for the item',
  }),
});

export const ItemSchema = z.object({
  purchaseOrderLineId: z.string().optional().meta({
    description: 'Line item identifier from the original purchase order',
  }),
  /** REF loop */
  references: ItemReferencesSchema.optional().meta({
    description: 'Reference numbers for the item',
  }),
  productIds: LineItemIdentifiersSchema.meta({
    description:
      'Product identification codes such as UPC, SKU, or vendor item number',
  }),
  /** PID */
  productAttributes: ProductAttributeDetailsSchema.optional().meta({
    description: 'Product attributes such as color, size, and description',
  }),
  /** LIN - Any of the LIN id/qualifier pairs with qualifier 'LT' */
  lotNumber: z
    .string()
    .optional()
    .meta({ description: 'Lot or batch number for the product' }),
  coilNumber: z.string().optional().meta({
    description:
      'Unique identifier for a coil, used in industrial materials (steel, aluminum)',
  }),
  /** SN1 - SN102/03 */
  quantityShipped: QuantitySchema.optional().meta({
    description: 'Quantity shipped for this item',
  }),
  /** DTM - DTM01/02 with DTM01 '036' Expiration */
  expirationDate: z
    .string()
    .date()
    .optional()
    .meta({ description: 'Expiration date of the product' }),
  /** DTM - DTM01/02 with DTM01 '405' Production Date */
  manufactureDate: z
    .string()
    .date()
    .optional()
    .meta({ description: 'Manufacture or production date of the product' }),
  /** Usually found in the LIN with CH qualifier */
  countryOfOrigin: z.string().optional().meta({
    description: 'Country where the product was manufactured',
  }),
  /**
   * PO4 - outer and inner can be combined to a single PO4
   * dimensions should be defined from the outer when combining.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details for the outer packaging (case/carton level)',
  }),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details for the inner packaging',
  }),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional().meta({
    description: 'Subline items for component or kit details',
  }),
  /** YNQ loop */
  assertions: z.array(AssertionItemDetailsSchema).optional().meta({
    description: 'Assertions or special conditions for this item',
  }),
});

export const CartonSchema = z.object({
  /** HL loop, HL03 'I' */
  items: z
    .array(ItemSchema)
    .meta({ description: 'Items contained in this carton' }),
  /** MAN - MAN01/02 with MAN01 value 'CP' Carrier-Assigned Package ID Number */
  trackingNumber: z.string().optional().meta({
    description: 'Carrier-assigned tracking number for the carton',
  }),
  /** MAN - MAN01/02 with MAN01 value 'GM' EAN/UCC Serial Shipping Container Code */
  serialShippingId: z.string().optional().meta({
    description: 'Serial Shipping Container Code (SSCC) for the carton',
  }),
  /** PO4 */
  cartonPhysicalDetails: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details of the carton',
  }),
  /** TD4 */
  specialHandling: z.array(SpecialHandlingDetailsSchema).optional().meta({
    description: 'Special handling requirements for the carton',
  }),
});

/** HL Loop, Tare level */
export const PalletCommonSchema = z.object({
  /** PKG */
  palletType: PalletTypeSchema.optional().meta({
    description: 'Type of pallet used',
  }),
  /** MAN - MAN01/02 with MAN01 value 'CP' Carrier-Assigned Package ID Number */
  trackingNumber: z.string().optional().meta({
    description: 'Carrier-assigned tracking number for the pallet',
  }),
  /** MAN - MAN01/02 with MAN01 value 'GM' EAN/UCC Serial Shipping Container Code */
  serialShippingId: z.string().optional().meta({
    description: 'Serial Shipping Container Code (SSCC) for the pallet',
  }),
  /** PAL02 */
  layersPerPallet: z
    .number()
    .int()
    .optional()
    .meta({ description: 'Number of layers stacked on the pallet' }),
  /** PAL03 */
  cartonsPerLayer: z.number().int().optional().meta({
    description: 'Number of cartons per layer on the pallet',
  }),
  /** PAL15 */
  palletExchangeType: PalletExchangeSchema.optional().meta({
    description: 'Pallet exchange or return arrangement',
  }),
  /** PO4, PAL */
  palletPhysicalDetails: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details of the pallet',
  }),
});

/** HL Loop, Pack level - HL loop, HL03 'P' */
export const PalletSOTPISchema = PalletCommonSchema.extend({
  cartons: z
    .array(CartonSchema)
    .meta({ description: 'Cartons contained on this pallet' }),
});

/** HL loop, HL03 'I' */
export const PalletSOTISchema = PalletCommonSchema.extend({
  items: z
    .array(ItemSchema)
    .meta({ description: 'Items contained on this pallet' }),
});

/** HL Loop, Order level */
export const OrderCommonSchema = z.object({
  purchaseOrderNumber: z.string().meta({
    description: 'Purchase order number for this shipment', // PRF01
  }),
  releaseNumber: z.string().optional().meta({
    description: 'Release number for blanket or contract orders',
  }),
  purchaseOrderDate: z
    .string()
    .date()
    .optional()
    .meta({ description: 'Date of the original purchase order' }),
  /** REF01/02 with qualifier 'CO' */
  customerOrderNumber: z
    .string()
    .optional()
    .meta({ description: 'Customer-assigned order number' }),
  parties: z
    .object({
      /** Order Level Z7 or BY */
      markFor: PartySchema.optional().meta({
        description: 'Mark-for party, the ultimate recipient of the goods',
      }),
    })
    .optional()
    .meta({ description: 'Parties associated with this order' }),
});

/** HL loop, HL03 'T' */
export const OrderSOTPISchema = OrderCommonSchema.extend({
  pallets: z.array(PalletSOTPISchema).meta({
    description: 'Pallets containing cartons with items for this order',
  }),
});

/** HL loop, HL03 'T' */
export const OrderSOTISchema = OrderCommonSchema.extend({
  pallets: z.array(PalletSOTISchema).meta({
    description: 'Pallets containing items directly for this order',
  }),
});

/** HL loop, HL03 'P' */
export const OrderSOPISchema = OrderCommonSchema.extend({
  cartons: z.array(CartonSchema).meta({
    description: 'Cartons containing items for this order',
  }),
});

export const OrdersSchema = z.union([
  z.array(OrderSOTPISchema),
  z.array(OrderSOTISchema),
  z.array(OrderSOPISchema),
]);

export const ShipNoticeSchema = z
  .object({
    /** BSN */
    purpose: z
      .enum([
        'original', // '00'
        'cancellation', // '01'
        'change', // ['02','03','04']
      ])
      .optional()
      .meta({
        description:
          'Purpose of the ship notice (e.g., original, change, cancellation)',
      }),
    shipmentId: z // BSN02
      .string()
      .meta({ description: 'Unique shipment identifier' }),
    carrierDetails: z
      .object({
        /** TD1 */
        quantityAndWeight: z.array(CarrierWeightDetailsSchema).optional().meta({
          description: 'Quantity and weight details for the shipment',
        }),
        /** TD5 */
        routing: z.array(RoutingDetailsSchema).optional().meta({
          description: 'Carrier routing and transportation details',
        }),
        /** TD3 */
        equipment: EquipmentDetailsSchema.optional().meta({
          description: 'Equipment details such as trailer information',
        }),
        /** FOB */
        freeOnBoard: z.array(FOBDetailsSchema).optional().meta({
          description: 'FOB (Free on Board) terms and conditions',
        }),
        /** TD4 */
        specialHandling: z.array(SpecialHandlingDetailsSchema).optional().meta({
          description: 'Special handling requirements for the shipment',
        }),
      })
      .optional()
      .meta({
        description: 'Carrier and shipping details for the shipment',
      }),
    references: AsnReferencesSchema.optional().meta({
      description: 'Reference numbers associated with the shipment',
    }),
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
        shipDate: z // 011
          .string()
          .date()
          .optional()
          .meta({ description: 'Date the goods were shipped' }),
        deliveryDate: z // 017, 067
          .string()
          .date()
          .optional()
          .meta({
            description: 'Estimated or scheduled delivery date',
          }),
      })
      .optional()
      .meta({
        description: 'Important dates such as ship date and delivery date',
      }),
    /** FOB */
    shippingPaymentTerms: z
      .enum([
        'prepaidBySeller', // FOB01 'PP' Prepaid (by Seller)
        'collect', // FOB01 'CC' Collect
      ])
      .optional()
      .meta({
        description:
          'Shipping payment terms (prepaid by seller or collect from buyer)',
      }),
    /**
     * N1 loop
     *
     * Map from 850 when possible, especially 'shipTo'.
     */
    parties: z
      .object({
        /** Buyer company name (N1 segment, SF) */
        shipFrom: PartySchema.optional().meta({
          description: 'Ship-from location where goods originate',
        }),
        /** Ship-to location (N1 segment, ST) */
        shipTo: PartySchema.optional().meta({
          description: 'Ship-to location where goods are being delivered',
        }),
        /** N1 segment, SU, VN */
        supplier: PartySchema.optional().meta({
          description: 'Supplier or vendor fulfilling the order',
        }),
      })
      .optional()
      .meta({
        description:
          'Parties involved in the shipment. Includes contact information where available',
      }),
    /** SAC loop */
    allowances: z
      .array(ServicePromotionAllowanceOrChargeSchema)
      .optional()
      .meta({
        description: 'Allowances or discounts applied to the shipment',
      }),
    charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
      description: 'Additional charges applied to the shipment',
    }),
    /** YNQ loop */
    assertions: AssertionHeaderDetailsSchema.optional().meta({
      description: 'Assertions or special conditions for the shipment',
    }),
    /** HL loop, HL03 'O' */
    orders: OrdersSchema.meta({
      description: 'Orders included in this shipment with their items',
    }),
  })
  .meta({ title: 'AdvanceShipNoticeSchema' });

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
