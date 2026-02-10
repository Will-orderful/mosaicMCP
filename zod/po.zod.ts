/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  ConditionsAndRestrictionsDetailsSchema,
  CurrencyDetailsSchema,
  DestinationQuantityDetailsSchema,
  FOBDetailsSchema,
  LineItemIdentifiersSchema,
  NoteDetailsSchema,
  PackagingMarkingDetailsSchema,
  PartySchema,
  PaymentTermsSchema,
  PhysicalDetailsSchema,
  PricingInformationDetailsSchema,
  ProductAttributeDetailsSchema,
  QuantitySchema,
  RoutingDetailsSchema,
  ServicePromotionAllowanceOrChargeSchema,
  SpecialHandlingDetailsSchema,
  SublineItemDetailsSchema,
  TaxDetailsSchema,
  UnitPriceBasisDetailsSchema,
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

export const PurchaseOrderReferencesSchema = z.object({
  /** REF* 11, CR */
  accountNumber: ReferenceDetailSchema.optional().meta({
    description: 'Account number or credit reference for the order',
  }),
  /** REF*AR */
  arrivalCode: ReferenceDetailSchema.optional().meta({
    description: 'Code indicating arrival information or instructions',
  }),
  /** REF*AN */
  associatedPurchaseOrderNumber: ReferenceDetailSchema.optional().meta({
    description: 'Related or parent purchase order number',
  }),
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional().meta({
    description: 'Reservation number',
  }),
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional().meta({
    description: 'Customer-assigned order number for tracking',
  }),
  /** REF*KK */
  deliveryReference: ReferenceDetailSchema.optional().meta({
    description: 'Reference number for delivery coordination',
  }),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional().meta({
    description: 'Identifier for the business division placing the order',
  }),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional().meta({
    description: 'Department number within the buying organization',
  }),
  /** REF*F9 */
  freightPayerReference: ReferenceDetailSchema.optional().meta({
    description: 'Freight payer reference number',
  }),
  /** REF*[IT] */
  internalCustomerNumber: ReferenceDetailSchema.optional().meta({
    description: 'Internal customer identifier used by the buyer',
  }),
  /** REF*[IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional().meta({
    description: 'Vendor or supplier identifier assigned by the buyer',
  }),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional().meta({
    description: 'Code classifying the type of merchandise',
  }),
  /** REF*PR */
  pricingQuote: ReferenceDetailSchema.optional().meta({
    description: 'Pricing quote reference number',
  }),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional().meta({
    description: 'Promotional campaign or deal identifier',
  }),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional().meta({
    description: 'Retail store location identifier',
  }),
  /** REF*GK */
  thirdPartyReferenceNumber: ReferenceDetailSchema.optional().meta({
    description: 'Reference number from a third-party system',
  }),
  /** REF*WS */
  warehouseStorageLocation: ReferenceDetailSchema.optional().meta({
    description: 'Warehouse or storage location identifier',
  }),
});

export const PurchaseOrderLineReferencesSchema = z.object({
  /** REF*CT */
  contractNumber: ReferenceDetailSchema.optional().meta({
    description: 'Contract number for this line item',
  }),
  /** REF*GX */
  customerOrderLineNumber: ReferenceDetailSchema.optional().meta({
    description: 'Customer order line number for this line item',
  }),
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional().meta({
    description: 'Customer order number for this line item',
  }),
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional().meta({
    description: 'Reservation number for this line item',
  }),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional().meta({
    description: 'Business division identifier for this line item',
  }),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional().meta({
    description: 'Department number for this line item',
  }),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional().meta({
    description: 'Merchandise classification code for this line item',
  }),
  /** REF*PR */
  pricingQuote: ReferenceDetailSchema.optional().meta({
    description: 'Pricing quote reference for this line item',
  }),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional().meta({
    description: 'Promotional campaign identifier for this line item',
  }),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional().meta({
    description: 'Store location identifier for this line item',
  }),
});

export const PurchaseOrderDatesSchema = z.object({
  cancelAfterDate: z // 001
    .string()
    .date()
    .optional()
    .meta({
      description:
        'Date after which the order should be cancelled if not fulfilled',
    }),
  customerOrderDate: z // 006, 806
    .string()
    .date()
    .optional()
    .meta({
      description: 'Date when the customer originally placed the order',
    }),
  earliestDeliveryDate: z // 064
    .string()
    .date()
    .optional()
    .meta({ description: 'Earliest acceptable date for delivery' }),
  earliestShipDate: z // 037
    .string()
    .date()
    .optional()
    .meta({ description: 'Earliest acceptable date for shipment' }),
  latestShipDate: z // 038
    .string()
    .date()
    .optional()
    .meta({ description: 'Latest acceptable date for shipment' }),
  latestDeliveryDate: z // 063
    .string()
    .date()
    .optional()
    .meta({ description: 'Latest acceptable date for delivery' }),
  pickupDate: z // 118
    .string()
    .date()
    .optional()
    .meta({ description: 'Scheduled date for pickup' }),
  promotionStartDate: z // 015
    .string()
    .date()
    .optional()
    .meta({ description: 'Start date of the promotional period' }),
  /** Can be used on release orders for the original PO date */
  purchaseOrderDate: z // 004
    .string()
    .date()
    .optional()
    .meta({
      description:
        'Date of the original purchase order, used on release orders',
    }),
  requestedDeliveryDate: z // 002, 017
    .string()
    .date()
    .optional()
    .meta({ description: 'Requested date for delivery' }),
  requestedShipDate: z // 010
    .string()
    .date()
    .optional()
    .meta({ description: 'Requested date for shipment' }),
  requestedDeliveryWeekOfDate: z // 077, 078
    .string()
    .date()
    .optional()
    .meta({
      description: 'Week during which delivery is requested',
    }),
});

export const PaperworkDetailSchema = z.object({
  /** PWK01 */
  reportType: z
    .enum([
      'purchasingSpecification', // PJ
      'storageInquiry', // PK
      'technicalInformation', // R5
      'billOfLading', // BL
      'orderAttachment', // AT
      'materialDataSheet', // MD
      'materialCertification', // CP
    ])
    .optional()
    .meta({ description: 'Type of report or document required' }),
  /** PWK02 */
  reportTransmissionType: z.enum(['withShipmentPackage']).optional().meta({
    description: 'Method by which the report should be transmitted',
  }),
  /** PWK03 */
  copiesNeeded: z.number().int().optional().meta({
    description: 'Number of copies of the document required',
  }),
  /** PWK06: PWK05=LE */
  isoLanguageCode: z
    .string()
    .optional()
    .meta({ description: 'ISO language code for the document' }),
  /** PWK06: PWK05=UR */
  url: z
    .string()
    .optional()
    .meta({ description: 'URL where the document can be accessed' }),
  /** PWK08 */
  action: z
    .enum(['generate'])
    .optional()
    .meta({ description: 'Action to be taken with the paperwork' }),
  /** PWK07 */
  description: z.string().optional().meta({
    description: 'Description or additional details about the paperwork',
  }),
});

/**
 * Optional notes or instructions (MSG/MTX/CTB/SAC segment)
 * There is no standard for identifying the type of note. It can be a combination of
 * the N901 and N902, the CTB, SAC etc.
 */
export const PurchaseOrderNotesSchema = z.object({
  /** Generic notes or standard legal agreements */
  general: NoteDetailsSchema.optional().meta({
    description: 'Generic notes or standard legal agreements',
  }),
  /** CTB02(CTB01 = OR) or MSG/MTX when the spec is clear */
  orderInstructions: NoteDetailsSchema.optional().meta({
    description: 'Special instructions for processing the order',
  }),
  /** CTB02(CTB01 = SR) or MSG/MTX when the spec is clear */
  shippingInstructions: NoteDetailsSchema.optional().meta({
    description: 'Special instructions for shipping the order',
  }),
  /** A message for the recipient, typically used in gift orders. Mainly found in dropship orders. */
  giftMessage: NoteDetailsSchema.optional().meta({
    description:
      'Message for the recipient, typically used in gift or dropship orders',
  }),
  /** Message that is printed on the packing slip. Often contains a code that could be mapped to text. */
  packingSlipMessage: NoteDetailsSchema.optional().meta({
    description: 'Message to be printed on the packing slip',
  }),
});

/** TXI */
export const PurchaseOrderTaxesSchema = z.object({
  /** TXI01 'CP' */
  countyTax: TaxDetailsSchema.optional().meta({
    description: 'County-level tax information',
  }),
  /** For TAX segment with no tax type or TXI01 = OH, TX */
  generalTaxInformation: TaxDetailsSchema.optional().meta({
    description: 'General tax information when no specific tax type applies',
  }),
  /** TXI01 'GS', 'VA' */
  goodsAndServicesTax: TaxDetailsSchema.optional().meta({
    description:
      'Goods and services tax (GST) or value-added tax (VAT) information',
  }),
  /** TXI01 'BE' */
  harmonizedSalesTax: TaxDetailsSchema.optional().meta({
    description: 'Harmonized sales tax (HST) information',
  }),
  /** TXI01 'T1' */
  preThresholdTax: TaxDetailsSchema.optional().meta({
    description: 'Tax applied before a threshold amount',
  }),
  /** TXI01 'T2' */
  postThresholdTax: TaxDetailsSchema.optional().meta({
    description: 'Tax applied after a threshold amount',
  }),
  /** TXI01 'SP' - PST/QST tax */
  stateProvincialTax: TaxDetailsSchema.optional().meta({
    description: 'State or provincial sales tax (PST/QST) information',
  }),
  /** TXI01 'SL', 'LS' */
  localTax: TaxDetailsSchema.optional().meta({
    description: 'Local tax information',
  }),
});

export const PurchaseOrderLineItemSchema = z.object({
  purchaseOrderLineId: z // PO101
    .string()
    .optional()
    .meta({
      description:
        'Unique identifier for the line item within the purchase order. Usually a simple counter, this number should be kept consistent when referencing a specific line item on return documents.',
    }),
  quantity: QuantitySchema.optional().meta({
    description: 'Quantity ordered for this line item',
  }),
  unitCostPrice: z // PO104
    .string()
    .optional()
    .meta({ description: 'Unit price or cost for the item' }),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional().meta({
    description: 'Basis on which the unit price is calculated',
  }),
  additionalPricing: z.array(PricingInformationDetailsSchema).optional().meta({
    description:
      'Additional pricing information such as list price or promotional pricing',
  }),
  /** PO1 */
  productIds: LineItemIdentifiersSchema.meta({
    description:
      'Product identification codes such as UPC, SKU, or vendor item number',
  }),
  /** PID, MEA, Some PO1 codes */
  productAttributes: ProductAttributeDetailsSchema.optional().meta({
    description: 'Product attributes such as color, size, and description',
  }),
  /**
   * PO4 When dimensions are included they apply to Pack/outerPack
   * unless multiple iterations are used and it's clearly separated.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details for the outer packaging (case/carton level)',
  }),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional().meta({
    description: 'Physical details for the inner packaging',
  }),
  /** PKG */
  packaging: z
    .array(PackagingMarkingDetailsSchema)
    .optional()
    .meta({ description: 'Packaging and marking requirements' }),
  /** Line level DTM */
  dates: PurchaseOrderDatesSchema.optional().meta({
    description: 'Date requirements specific to this line item',
  }),
  /** Line level REF */
  references: PurchaseOrderLineReferencesSchema.optional().meta({
    description: 'Reference numbers specific to this line item',
  }),
  /** SDQ */
  destinationQuantities: DestinationQuantityDetailsSchema.optional().meta({
    description: 'Quantity distribution across multiple destinations',
  }),
  /** SAC loop */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
    description: 'Allowances or discounts applied to this line item',
  }),
  /** SAC loop */
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
    description: 'Additional charges applied to this line item',
  }),
  /** AMT: If the Debit flag is used, amount should be negative */
  monetaryAmounts: z
    .object({
      gross: z // AMT01 = '1', 'GB
        .string()
        .optional()
        .meta({
          description: 'Gross monetary amount for the line item',
        }),
      net: z // 'N'
        .string()
        .optional()
        .meta({
          description: 'Net monetary amount for the line item',
        }),
    })
    .optional()
    .meta({ description: 'Monetary amounts for the line item' }),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional().meta({
    description: 'Subline items for component or kit details',
  }),
  notes: PurchaseOrderNotesSchema.optional().meta({
    description: 'Notes and instructions for this line item',
  }),
  paperwork: z.array(PaperworkDetailSchema).optional().meta({
    description: 'Paperwork requirements for this line item',
  }),
  conditionsAndRestrictions: z
    .array(ConditionsAndRestrictionsDetailsSchema)
    .optional()
    .meta({
      description: 'Conditions and restrictions for this line item',
    }),
  carrierDetails: z
    .object({
      routing: z.array(RoutingDetailsSchema).optional().meta({
        description: 'Carrier routing information for this line item',
      }),
      freeOnBoard: z.array(FOBDetailsSchema).optional().meta({
        description: 'FOB (Free on Board) terms for this line item',
      }),
    })
    .optional()
    .meta({
      description: 'Carrier and shipping details for this line item',
    }),
});

/**
 * Simplified PurchaseOrder schema representing the EDI 850 document
 */
export const PurchaseOrderSchema = z
  .object({
    /** Intended purpose of the purchase order transaction (BEG01) */
    purpose: z
      .enum([
        'original', // '00'
        'cancellation', // '01'
        'change', // ['02','03','04']
        'replace', // '05'
        'confirmation', // '06'
      ])
      .meta({
        description:
          'Intended purpose of the purchase order transaction (e.g., original, change, cancellation)',
      }),
    /** Type of purchase order issued (BEG02) */
    purchaseOrderType: z
      .enum([
        'blanketEstimated', // 'BE'
        'blanketFirm', // 'BK'
        'confirmation', // 'CF'
        'containerFloor', // 'CF' (EC UTPOPIA/Furniture)
        'floorSample', // 'FL' (EC UTPOPIA/Furniture)
        'dropship', // 'DS'
        'release', // 'RL'
        'rushOrder', // 'RO'
        'standalone', // 'SA'
      ])
      .meta({
        description:
          'Type of purchase order issued (e.g., standalone, dropship, release)',
      }),
    /** Unique purchase order number (BEG03) */
    purchaseOrderNumber: z.string().meta({
      description: 'Unique purchase order number assigned by the buyer',
    }),
    /** Date the purchase order was issued (BEG05) */
    purchaseOrderDate: z
      .string()
      .date()
      .meta({ description: 'Date the purchase order was issued' }),
    /** BEG06 only if used correctly */
    contractNumber: z.string().optional().meta({
      description: 'Contract number associated with the purchase order',
    }),
    /** BEG04 */
    releaseNumber: z.string().optional().meta({
      description: 'Release number for blanket or contract orders',
    }),
    /** BEG07 When used to request a response to the 860 */
    acknowledgmentType: z
      .enum([
        'withDetail', // 'AC'
        'withExceptionDetail', // 'AE'
        'productReplenishment', // 'AP'
        'notRequired', // 'NA'
      ])
      .optional()
      .meta({
        description: 'Type of acknowledgment requested from the supplier',
      }),
    conditionsAndRestrictions: z
      .array(ConditionsAndRestrictionsDetailsSchema)
      .optional()
      .meta({
        description:
          'Order-level conditions and restrictions such as backorder policy',
      }),
    parties: z
      .object({
        buyer: PartySchema.optional().meta({
          description: 'Buying party who is purchasing the product or service',
        }),
        shipTo: PartySchema.optional().meta({
          description: 'Ship-to location where goods should be delivered',
        }),
        billTo: PartySchema.optional().meta({
          description: 'Bill-to location for invoicing',
        }),
        shipFrom: PartySchema.optional().meta({
          description: 'Ship-from location where goods originate',
        }),
        accountsPayable: PartySchema.optional().meta({
          description: 'Accounts payable party for invoice processing',
        }),
        soldTo: PartySchema.optional().meta({
          description: 'Sold-to party, the entity to whom goods are sold',
        }),
        supplier: PartySchema.optional().meta({
          description: 'Supplier or vendor fulfilling the order',
        }),
      })
      .optional()
      .meta({
        description:
          'Parties involved in the purchase order transaction. Includes contact information where available',
      }),
    buyersCurrency: CurrencyDetailsSchema.optional().meta({
      description: 'Currency used by the buyer for the transaction',
    }),
    sellersCurrency: CurrencyDetailsSchema.optional().meta({
      description: 'Currency used by the seller for the transaction',
    }),
    notes: PurchaseOrderNotesSchema.optional().meta({
      description: 'Notes and instructions for the order',
    }),
    paperwork: z.array(PaperworkDetailSchema).optional().meta({
      description: 'Paperwork and documentation requirements',
    }),
    packaging: z.array(PackagingMarkingDetailsSchema).optional().meta({
      description: 'Packaging and marking requirements for the order',
    }),
    termsOfSale: PaymentTermsSchema.optional().meta({
      description: 'Payment terms and conditions for the order',
    }),
    references: PurchaseOrderReferencesSchema.optional().meta({
      description: 'Reference numbers associated with the order',
    }),
    dates: PurchaseOrderDatesSchema.optional().meta({
      description:
        'Important dates for the order such as purchase order date, ship date, and requested delivery date',
    }),
    carrierDetails: z
      .object({
        routing: z.array(RoutingDetailsSchema).optional().meta({
          description: 'Carrier routing and transportation method details',
        }),
        freeOnBoard: z.array(FOBDetailsSchema).optional().meta({
          description: 'FOB (Free on Board) terms and conditions',
        }),
        specialHandling: z.array(SpecialHandlingDetailsSchema).optional().meta({
          description: 'Special handling requirements for the shipment',
        }),
      })
      .optional()
      .meta({
        description: 'Carrier and shipping details for the order',
      }),
    allowances: z
      .array(ServicePromotionAllowanceOrChargeSchema)
      .optional()
      .meta({
        description: 'Allowances or discounts applied to the order',
      }),
    charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
      description: 'Additional charges applied to the order',
    }),
    monetaryAmounts: z
      .object({
        net: z
          .string()
          .optional()
          .meta({ description: 'Net monetary amount for the order' }),
        gross: z.string().optional().meta({
          description: 'Gross monetary amount for the order',
        }),
      })
      .optional()
      .meta({ description: 'Monetary amounts for the order' }),
    taxes: PurchaseOrderTaxesSchema.optional().meta({
      description: 'Tax information for the order',
    }),
    lineItems: z.array(PurchaseOrderLineItemSchema).meta({
      description: 'Line items included in the purchase order',
    }),
  })
  .meta({ title: 'PurchaseOrderSchema' });

export type PurchaseOrder = z.infer<typeof PurchaseOrderSchema>;
export type PurchaseOrderLineItem = z.infer<typeof PurchaseOrderLineItemSchema>;
export type PurchaseOrderReferences = z.infer<
  typeof PurchaseOrderReferencesSchema
>;
export type PurchaseOrderLineReferences = z.infer<
  typeof PurchaseOrderLineReferencesSchema
>;
export type PurchaseOrderDates = z.infer<typeof PurchaseOrderDatesSchema>;
export type PaperworkDetail = z.infer<typeof PaperworkDetailSchema>;
export type PurchaseOrderNotes = z.infer<typeof PurchaseOrderNotesSchema>;
export type PurchaseOrderTaxes = z.infer<typeof PurchaseOrderTaxesSchema>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
