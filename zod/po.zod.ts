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
    .describe(
      JSON.stringify({ description: 'The reference identifier value' }),
    ),
  description: z
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Additional description or context for the reference',
      }),
    ),
});

export const PurchaseOrderReferencesSchema = z.object({
  /** REF* 11, CR */
  accountNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Account number or credit reference for the order',
    }),
  ),
  /** REF*AR */
  arrivalCode: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Code indicating arrival information or instructions',
    }),
  ),
  /** REF*AN */
  associatedPurchaseOrderNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Related or parent purchase order number' }),
  ),
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Reservation number',
    }),
  ),
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Customer-assigned order number for tracking',
    }),
  ),
  /** REF*KK */
  deliveryReference: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Reference number for delivery coordination',
    }),
  ),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Identifier for the business division placing the order',
    }),
  ),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Department number within the buying organization',
    }),
  ),
  /** REF*[IT] */
  internalCustomerNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Internal customer identifier used by the buyer',
    }),
  ),
  /** REF*[IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Vendor or supplier identifier assigned by the buyer',
    }),
  ),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Code classifying the type of merchandise' }),
  ),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Promotional campaign or deal identifier' }),
  ),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Retail store location identifier' }),
  ),
  /** REF*GK */
  thirdPartyReferenceNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Reference number from a third-party system',
    }),
  ),
  /** REF*WS */
  warehouseStorageLocation: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Warehouse or storage location identifier' }),
  ),
});

export const PurchaseOrderLineReferencesSchema = z.object({
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Reservation number for this line item',
    }),
  ),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Business division identifier for this line item',
    }),
  ),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({ description: 'Department number for this line item' }),
  ),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Merchandise classification code for this line item',
    }),
  ),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Promotional campaign identifier for this line item',
    }),
  ),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional().describe(
    JSON.stringify({
      description: 'Store location identifier for this line item',
    }),
  ),
});

export const PurchaseOrderDatesSchema = z.object({
  cancelAfterDate: z // 001
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Date after which the order should be cancelled if not fulfilled',
      }),
    ),
  customerOrderDate: z // 006, 806
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Date when the customer originally placed the order',
      }),
    ),
  earliestDeliveryDate: z // 064
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Earliest acceptable date for delivery' }),
    ),
  earliestShipDate: z // 037
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Earliest acceptable date for shipment' }),
    ),
  latestShipDate: z // 038
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Latest acceptable date for shipment' }),
    ),
  latestDeliveryDate: z // 063
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Latest acceptable date for delivery' }),
    ),
  pickupDate: z // 118
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Scheduled date for pickup' })),
  promotionStartDate: z // 015
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({ description: 'Start date of the promotional period' }),
    ),
  /** Can be used on release orders for the original PO date */
  purchaseOrderDate: z // 004
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Date of the original purchase order, used on release orders',
      }),
    ),
  requestedDeliveryDate: z // 002, 017
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Requested date for delivery' })),
  requestedShipDate: z // 010
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Requested date for shipment' })),
  requestedDeliveryWeekOfDate: z // 077, 078
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Week during which delivery is requested',
      }),
    ),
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
    .describe(
      JSON.stringify({ description: 'Type of report or document required' }),
    ),
  /** PWK02 */
  reportTransmissionType: z
    .enum(['withShipmentPackage'])
    .optional()
    .describe(
      JSON.stringify({
        description: 'Method by which the report should be transmitted',
      }),
    ),
  /** PWK03 */
  copiesNeeded: z
    .number()
    .int()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Number of copies of the document required',
      }),
    ),
  /** PWK06: PWK05=LE */
  isoLanguageCode: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'ISO language code for the document' }),
    ),
  /** PWK06: PWK05=UR */
  url: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'URL where the document can be accessed' }),
    ),
  /** PWK08 */
  action: z
    .enum(['generate'])
    .optional()
    .describe(
      JSON.stringify({ description: 'Action to be taken with the paperwork' }),
    ),
  /** PWK07 */
  description: z
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Description or additional details about the paperwork',
      }),
    ),
});

/**
 * Optional notes or instructions (MSG/MTX/CTB/SAC segment)
 * There is no standard for identifying the type of note. It can be a combination of
 * the N901 and N902, the CTB, SAC etc.
 */
export const PurchaseOrderNotesSchema = z.object({
  /** Generic notes or standard legal agreements */
  general: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Generic notes or standard legal agreements',
    }),
  ),
  /** CTB02(CTB01 = OR) or MSG/MTX when the spec is clear */
  orderInstructions: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Special instructions for processing the order',
    }),
  ),
  /** CTB02(CTB01 = SR) or MSG/MTX when the spec is clear */
  shippingInstructions: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Special instructions for shipping the order',
    }),
  ),
  /** A message for the recipient, typically used in gift orders. Mainly found in dropship orders. */
  giftMessage: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description:
        'Message for the recipient, typically used in gift or dropship orders',
    }),
  ),
  /** Message that is printed on the packing slip. Often contains a code that could be mapped to text. */
  packingSlipMessage: NoteDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Message to be printed on the packing slip',
    }),
  ),
});

/** TXI */
export const PurchaseOrderTaxesSchema = z.object({
  /** TXI01 'CP' */
  countyTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({ description: 'County-level tax information' }),
  ),
  /** For TAX segment with no tax type or TXI01 = OH, TX */
  generalTaxInformation: TaxDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'General tax information when no specific tax type applies',
    }),
  ),
  /** TXI01 'GS', 'VA' */
  goodsAndServicesTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({
      description:
        'Goods and services tax (GST) or value-added tax (VAT) information',
    }),
  ),
  /** TXI01 'BE' */
  harmonizedSalesTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Harmonized sales tax (HST) information' }),
  ),
  /** TXI01 'T1' */
  preThresholdTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Tax applied before a threshold amount' }),
  ),
  /** TXI01 'T2' */
  postThresholdTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Tax applied after a threshold amount' }),
  ),
  /** TXI01 'SP' - PST/QST tax */
  stateProvincialTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'State or provincial sales tax (PST/QST) information',
    }),
  ),
  /** TXI01 'SL', 'LS' */
  localTax: TaxDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Local tax information' }),
  ),
});

export const PurchaseOrderLineItemSchema = z.object({
  purchaseOrderLineId: z // PO101
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Unique identifier for the line item within the purchase order. Usually a simple counter, this number should be kept consistent when referencing a specific line item on return documents.',
      }),
    ),
  quantity: QuantitySchema.optional().describe(
    JSON.stringify({ description: 'Quantity ordered for this line item' }),
  ),
  unitCostPrice: z // PO104
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Unit price or cost for the item' }),
    ),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Basis on which the unit price is calculated',
    }),
  ),
  additionalPricing: z
    .array(PricingInformationDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Additional pricing information such as list price or promotional pricing',
      }),
    ),
  /** PO1 */
  productIds: LineItemIdentifiersSchema.describe(
    JSON.stringify({
      description:
        'Product identification codes such as UPC, SKU, or vendor item number',
    }),
  ),
  /** PID, MEA, Some PO1 codes */
  productAttributes: ProductAttributeDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Product attributes such as color, size, and description',
    }),
  ),
  /**
   * PO4 When dimensions are included they apply to Pack/outerPack
   * unless multiple iterations are used and it's clearly separated.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional().describe(
    JSON.stringify({
      description:
        'Physical details for the outer packaging (case/carton level)',
    }),
  ),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Physical details for the inner packaging' }),
  ),
  /** PKG */
  packaging: z
    .array(PackagingMarkingDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({ description: 'Packaging and marking requirements' }),
    ),
  /** Line level DTM */
  dates: PurchaseOrderDatesSchema.optional().describe(
    JSON.stringify({
      description: 'Date requirements specific to this line item',
    }),
  ),
  /** Line level REF */
  references: PurchaseOrderLineReferencesSchema.optional().describe(
    JSON.stringify({
      description: 'Reference numbers specific to this line item',
    }),
  ),
  /** SDQ */
  destinationQuantities: DestinationQuantityDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Quantity distribution across multiple destinations',
    }),
  ),
  /** SAC loop */
  allowances: z
    .array(ServicePromotionAllowanceOrChargeSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Allowances or discounts applied to this line item',
      }),
    ),
  /** SAC loop */
  charges: z
    .array(ServicePromotionAllowanceOrChargeSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Additional charges applied to this line item',
      }),
    ),
  /** AMT: If the Debit flag is used, amount should be negative */
  monetaryAmounts: z
    .object({
      gross: z // AMT01 = '1', 'GB
        .string()
        .optional()
        .describe(
          JSON.stringify({
            description: 'Gross monetary amount for the line item',
          }),
        ),
      net: z // 'N'
        .string()
        .optional()
        .describe(
          JSON.stringify({
            description: 'Net monetary amount for the line item',
          }),
        ),
    })
    .optional()
    .describe(
      JSON.stringify({ description: 'Monetary amounts for the line item' }),
    ),
  /** SLN loop */
  sublineItems: z
    .array(SublineItemDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Subline items for component or kit details',
      }),
    ),
  notes: PurchaseOrderNotesSchema.optional().describe(
    JSON.stringify({
      description: 'Notes and instructions for this line item',
    }),
  ),
  paperwork: z
    .array(PaperworkDetailSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Paperwork requirements for this line item',
      }),
    ),
  conditionsAndRestrictions: z
    .array(ConditionsAndRestrictionsDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Conditions and restrictions for this line item',
      }),
    ),
  carrierDetails: z
    .object({
      routing: z
        .array(RoutingDetailsSchema)
        .optional()
        .describe(
          JSON.stringify({
            description: 'Carrier routing information for this line item',
          }),
        ),
      freeOnBoard: z
        .array(FOBDetailsSchema)
        .optional()
        .describe(
          JSON.stringify({
            description: 'FOB (Free on Board) terms for this line item',
          }),
        ),
    })
    .optional()
    .describe(
      JSON.stringify({
        description: 'Carrier and shipping details for this line item',
      }),
    ),
});

/**
 * Simplified PurchaseOrder schema representing the EDI 850 document
 */
export const PurchaseOrderSchema = z.object({
  /** Intended purpose of the purchase order transaction (BEG01) */
  purpose: z
    .enum([
      'original', // '00'
      'cancellation', // '01'
      'change', // ['02','03','04']
      'replace', // '05'
      'confirmation', // '06'
    ])
    .describe(
      JSON.stringify({
        description:
          'Intended purpose of the purchase order transaction (e.g., original, change, cancellation)',
      }),
    ),
  /** Type of purchase order issued (BEG02) */
  purchaseOrderType: z
    .enum([
      'blanketEstimated', // 'BE'
      'blanketFirm', // 'BK'
      'dropship', // 'DS'
      'release', // 'RL'
      'rushOrder', // 'RO'
      'standalone', // 'SA'
    ])
    .describe(
      JSON.stringify({
        description:
          'Type of purchase order issued (e.g., standalone, dropship, release)',
      }),
    ),
  /** Unique purchase order number (BEG03) */
  purchaseOrderNumber: z.string().describe(
    JSON.stringify({
      description: 'Unique purchase order number assigned by the buyer',
    }),
  ),
  /** Date the purchase order was issued (BEG05) */
  purchaseOrderDate: z
    .string()
    .date()
    .describe(
      JSON.stringify({ description: 'Date the purchase order was issued' }),
    ),
  /** BEG06 only if used correctly */
  contractNumber: z
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Contract number associated with the purchase order',
      }),
    ),
  /** BEG04 */
  releaseNumber: z
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Release number for blanket or contract orders',
      }),
    ),
  /** BEG07 When used to request a response to the 860 */
  acknowledgmentType: z
    .enum([
      'withDetail', // 'AC'
      'withExceptionDetail', // 'AE'
      'productReplenishment', // 'AP'
      'notRequired', // 'NA'
    ])
    .optional()
    .describe(
      JSON.stringify({
        description: 'Type of acknowledgment requested from the supplier',
      }),
    ),
  conditionsAndRestrictions: z
    .array(ConditionsAndRestrictionsDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({
        description:
          'Order-level conditions and restrictions such as backorder policy',
      }),
    ),
  parties: z
    .object({
      buyer: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Buying party who is purchasing the product or service',
        }),
      ),
      shipTo: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Ship-to location where goods should be delivered',
        }),
      ),
      billTo: PartySchema.optional().describe(
        JSON.stringify({ description: 'Bill-to location for invoicing' }),
      ),
      shipFrom: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Ship-from location where goods originate',
        }),
      ),
      accountsPayable: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Accounts payable party for invoice processing',
        }),
      ),
      soldTo: PartySchema.optional().describe(
        JSON.stringify({
          description: 'Sold-to party, the entity to whom goods are sold',
        }),
      ),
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
          'Parties involved in the purchase order transaction. Includes contact information where available',
      }),
    ),
  buyersCurrency: CurrencyDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Currency used by the buyer for the transaction',
    }),
  ),
  sellersCurrency: CurrencyDetailsSchema.optional().describe(
    JSON.stringify({
      description: 'Currency used by the seller for the transaction',
    }),
  ),
  notes: PurchaseOrderNotesSchema.optional().describe(
    JSON.stringify({ description: 'Notes and instructions for the order' }),
  ),
  paperwork: z
    .array(PaperworkDetailSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Paperwork and documentation requirements',
      }),
    ),
  packaging: z
    .array(PackagingMarkingDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Packaging and marking requirements for the order',
      }),
    ),
  termsOfSale: PaymentTermsSchema.optional().describe(
    JSON.stringify({
      description: 'Payment terms and conditions for the order',
    }),
  ),
  references: PurchaseOrderReferencesSchema.optional().describe(
    JSON.stringify({
      description: 'Reference numbers associated with the order',
    }),
  ),
  dates: PurchaseOrderDatesSchema.optional().describe(
    JSON.stringify({
      description:
        'Important dates for the order such as purchase order date, ship date, and requested delivery date',
    }),
  ),
  carrierDetails: z
    .object({
      routing: z
        .array(RoutingDetailsSchema)
        .optional()
        .describe(
          JSON.stringify({
            description: 'Carrier routing and transportation method details',
          }),
        ),
      freeOnBoard: z
        .array(FOBDetailsSchema)
        .optional()
        .describe(
          JSON.stringify({
            description: 'FOB (Free on Board) terms and conditions',
          }),
        ),
      specialHandling: z
        .array(SpecialHandlingDetailsSchema)
        .optional()
        .describe(
          JSON.stringify({
            description: 'Special handling requirements for the shipment',
          }),
        ),
    })
    .optional()
    .describe(
      JSON.stringify({
        description: 'Carrier and shipping details for the order',
      }),
    ),
  allowances: z
    .array(ServicePromotionAllowanceOrChargeSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Allowances or discounts applied to the order',
      }),
    ),
  charges: z
    .array(ServicePromotionAllowanceOrChargeSchema)
    .optional()
    .describe(
      JSON.stringify({
        description: 'Additional charges applied to the order',
      }),
    ),
  monetaryAmounts: z
    .object({
      net: z
        .string()
        .optional()
        .describe(
          JSON.stringify({ description: 'Net monetary amount for the order' }),
        ),
      gross: z
        .string()
        .optional()
        .describe(
          JSON.stringify({
            description: 'Gross monetary amount for the order',
          }),
        ),
    })
    .optional()
    .describe(
      JSON.stringify({ description: 'Monetary amounts for the order' }),
    ),
  taxes: PurchaseOrderTaxesSchema.optional().describe(
    JSON.stringify({ description: 'Tax information for the order' }),
  ),
  lineItems: z.array(PurchaseOrderLineItemSchema).describe(
    JSON.stringify({
      description: 'Line items included in the purchase order',
    }),
  ),
});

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
