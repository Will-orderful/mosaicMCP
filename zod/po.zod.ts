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
  value: z.string().optional(),
  description: z.string().optional(),
});

export const PurchaseOrderReferencesSchema = z.object({
  /** REF* 11, CR */
  accountNumber: ReferenceDetailSchema.optional(),
  /** REF*AR */
  arrivalCode: ReferenceDetailSchema.optional(),
  /** REF*AN */
  associatedPurchaseOrderNumber: ReferenceDetailSchema.optional(),
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional(),
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional(),
  /** REF*KK */
  deliveryReference: ReferenceDetailSchema.optional(),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional(),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional(),
  /** REF*[IT] */
  internalCustomerNumber: ReferenceDetailSchema.optional(),
  /** REF*[IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional(),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional(),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional(),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional(),
  /** REF*GK */
  thirdPartyReferenceNumber: ReferenceDetailSchema.optional(),
  /** REF*WS */
  warehouseStorageLocation: ReferenceDetailSchema.optional(),
});

export const PurchaseOrderLineReferencesSchema = z.object({
  /** REF*CNO, CS for Macy's */
  reservationNumber: ReferenceDetailSchema.optional(),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional(),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional(),
  /** REF*MR */
  merchandiseTypeCode: ReferenceDetailSchema.optional(),
  /** REF*PD */
  promotionNumber: ReferenceDetailSchema.optional(),
  /** REF*ST */
  storeNumber: ReferenceDetailSchema.optional(),
});


export const PurchaseOrderDatesSchema = z.object({
  cancelAfterDate: z.string().date().optional(), // 001
  customerOrderDate: z.string().date().optional(), // 006, 806
  earliestDeliveryDate: z.string().date().optional(), // 064
  earliestShipDate: z.string().date().optional(), // 037
  latestShipDate: z.string().date().optional(), // 038
  latestDeliveryDate: z.string().date().optional(), // 063
  pickupDate: z.string().date().optional(), // 118
  promotionStartDate: z.string().date().optional(), // 015
  /** Can be used on release orders for the original PO date */
  purchaseOrderDate: z.string().date().optional(), // 004
  requestedDeliveryDate: z.string().date().optional(), // 002, 017
  requestedShipDate: z.string().date().optional(), // 010
  requestedDeliveryWeekOfDate: z.string().date().optional(), // 077, 078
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
    .optional(),
  /** PWK02 */
  reportTransmissionType: z.enum(['withShipmentPackage']).optional(),
  /** PWK03 */
  copiesNeeded: z.number().int().optional(),
  /** PWK06: PWK05=LE */
  isoLanguageCode: z.string().optional(),
  /** PWK06: PWK05=UR */
  url: z.string().optional(),
  /** PWK08 */
  action: z.enum(['generate']).optional(),
  /** PWK07 */
  description: z.string().optional(),
});

/**
 * Optional notes or instructions (MSG/MTX/CTB/SAC segment)
 * There is no standard for identifying the type of note. It can be a combination of
 * the N901 and N902, the CTB, SAC etc.
 */
export const PurchaseOrderNotesSchema = z.object({
  /** Generic notes or standard legal agreements */
  general: NoteDetailsSchema.optional(),
  /** CTB02(CTB01 = OR) or MSG/MTX when the spec is clear */
  orderInstructions: NoteDetailsSchema.optional(),
  /** CTB02(CTB01 = SR) or MSG/MTX when the spec is clear */
  shippingInstructions: NoteDetailsSchema.optional(),
  /** A message for the recipient, typically used in gift orders. Mainly found in dropship orders. */
  giftMessage: NoteDetailsSchema.optional(),
  /** Message that is printed on the packing slip. Often contains a code that could be mapped to text. */
  packingSlipMessage: NoteDetailsSchema.optional(),
});

/** TXI */
export const PurchaseOrderTaxesSchema = z.object({
  /** TXI01 'CP' */
  countyTax: TaxDetailsSchema.optional(),
  /** For TAX segment with no tax type or TXI01 = OH, TX */
  generalTaxInformation: TaxDetailsSchema.optional(),
  /** TXI01 'GS', 'VA' */
  goodsAndServicesTax: TaxDetailsSchema.optional(),
  /** TXI01 'BE' */
  harmonizedSalesTax: TaxDetailsSchema.optional(),
  /** TXI01 'T1' */
  preThresholdTax: TaxDetailsSchema.optional(),
  /** TXI01 'T2' */
  postThresholdTax: TaxDetailsSchema.optional(),
  /** TXI01 'SP' - PST/QST tax */
  stateProvincialTax: TaxDetailsSchema.optional(),
  /** TXI01 'SL', 'LS' */
  localTax: TaxDetailsSchema.optional(),
});

export const PurchaseOrderLineItemSchema = z.object({
  purchaseOrderLineId: z.string().optional(), // PO101
  quantity: QuantitySchema.optional(),
  unitCostPrice: z.string().optional(), // PO104
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  additionalPricing: z.array(PricingInformationDetailsSchema).optional(),
  /** PO1 */
  productIds: LineItemIdentifiersSchema,
  /** PID, MEA, Some PO1 codes */
  productAttributes: ProductAttributeDetailsSchema.optional(),
  /**
   * PO4 When dimensions are included they apply to Pack/outerPack
   * unless multiple iterations are used and it's clearly separated.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional(),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional(),
  /** PKG */
  packaging: z.array(PackagingMarkingDetailsSchema).optional(),
  /** Line level DTM */
  dates: PurchaseOrderDatesSchema.optional(),
  /** Line level REF */
  references: PurchaseOrderLineReferencesSchema.optional(),
  /** SDQ */
  destinationQuantities: DestinationQuantityDetailsSchema.optional(),
  /** SAC loop */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  /** SAC loop */
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  /** AMT: If the Debit flag is used, amount should be negative */
  monetaryAmounts: z
    .object({
      gross: z.string().optional(), // AMT01 = '1', 'GB
      net: z.string().optional(), // 'N'
    })
    .optional(),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional(),
  notes: PurchaseOrderNotesSchema.optional(),
  paperwork: z.array(PaperworkDetailSchema).optional(),
  conditionsAndRestrictions: z
    .array(ConditionsAndRestrictionsDetailsSchema)
    .optional(),
  carrierDetails: z
    .object({
      routing: z.array(RoutingDetailsSchema).optional(),
      freeOnBoard: z.array(FOBDetailsSchema).optional(),
    })
    .optional(),
});

/**
 * Simplified PurchaseOrder schema representing the EDI 850 document
 */
export const PurchaseOrderSchema = z.object({
  /** Intended purpose of the purchase order transaction (BEG01) */
  purpose: z.enum([
    'original', // '00'
    'cancellation', // '01'
    'change', // ['02','03','04']
    'replace', // '05'
    'confirmation', // '06'
  ]),
  /** Type of purchase order issued (BEG02) */
  purchaseOrderType: z.enum([
    'blanketEstimated', // 'BE'
    'blanketFirm', // 'BK'
    'dropship', // 'DS'
    'release', // 'RL'
    'rushOrder', // 'RO'
    'standalone', // 'SA'
  ]),
  /** Unique purchase order number (BEG03) */
  purchaseOrderNumber: z.string(),
  /** Date the purchase order was issued (BEG05) */
  purchaseOrderDate: z.string().date(),
  /** BEG06 only if used correctly */
  contractNumber: z.string().optional(),
  /** BEG04 */
  releaseNumber: z.string().optional(),
  /** BEG07 When used to request a response to the 860 */
  acknowledgmentType: z
    .enum([
      'withDetail', // 'AC'
      'withExceptionDetail', // 'AE'
      'productReplenishment', // 'AP'
      'notRequired', // 'NA'
    ])
    .optional(),
  conditionsAndRestrictions: z
    .array(ConditionsAndRestrictionsDetailsSchema)
    .optional(),
  parties: z
    .object({
      /**
       * (N1 segment, BY) Buying Party = Party who is purchasing the
       * product and/or service, but is not necessarily initiating the order
       */
      buyer: PartySchema.optional(),
      /** Ship-to location (N1 segment, ST) */
      shipTo: PartySchema.optional(),
      /** Bill-to location (N1 segment, BT) */
      billTo: PartySchema.optional(),
      shipFrom: PartySchema.optional(),
      /**
       * Invoice-to or accounts payable party (N1 segment, PO)
       * Used when the individual AP department may be different from
       * the parent bill to department.
       */
      accountsPayable: PartySchema.optional(),
      /** N1 segment, SO */
      soldTo: PartySchema.optional(),
      /** N1 segment, SU, VN */
      supplier: PartySchema.optional(),
    })
    .optional(),
  /** Currency code (CUR segment) */
  buyersCurrency: CurrencyDetailsSchema.optional(),
  /** Currency code (CUR segment) */
  sellersCurrency: CurrencyDetailsSchema.optional(),
  /*N9*/
  notes: PurchaseOrderNotesSchema.optional(),
  paperwork: z.array(PaperworkDetailSchema).optional(),
  /** PKG */
  packaging: z.array(PackagingMarkingDetailsSchema).optional(),
  /*ITD*/
  termsOfSale: PaymentTermsSchema.optional(),
  /*REF*/
  references: PurchaseOrderReferencesSchema.optional(),
  /** DTM */
  dates: PurchaseOrderDatesSchema.optional(),
  carrierDetails: z
    .object({
      routing: z.array(RoutingDetailsSchema).optional(),
      freeOnBoard: z.array(FOBDetailsSchema).optional(),
      specialHandling: z.array(SpecialHandlingDetailsSchema).optional(),
    })
    .optional(),
  /** SAC loop */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  /** AMT If the Debit flag is used, amount should be negative */
  monetaryAmounts: z
    .object({
      net: z.string().optional(), // N
      gross: z.string().optional(), // 1, 'GV
    })
    .optional(),
  taxes: PurchaseOrderTaxesSchema.optional(),
  /** Purchase order line items (PO1 loop) */
  lineItems: z.array(PurchaseOrderLineItemSchema),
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
