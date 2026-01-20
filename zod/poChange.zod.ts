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
  requestedDeliveryWeekOfDate: z.string().date().optional(), // 077, 078
  requestedShipDate: z.string().date().optional(), // 010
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
export const PurchaseOrderChangeNotesSchema = z.object({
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
export const PurchaseOrderChangeTaxesSchema = z.object({
  /** For TAX segment */
  generalTaxInformation: TaxDetailsSchema.optional(),
});

/** POC loop */
export const PurchaseOrderChangeLineItemSchema = z.object({
  purchaseOrderLineId: z.string().optional(), // POC01
  /** POC02 */
  changeReason: z
    .enum([
      'addItem', // AI
      'deleteItem', // DI
      'changeToItem', // CA, PC, PQ, PR, RZ
    ])
    .optional(),
  /**
   * Quantity changes
   * Some Leaders will send the new, updated quantity in the POC04 field, but others will send
   * change amount. We should calculate original, change and new quantities whenever not provided.
   */
  /** POC03 - Quantity before the change */
  originalQuantity: QuantitySchema.optional(),
  /** Amount of change in quantity. Negative if the quantity is decreasing, positive if the quantity is increasing. */
  changeInQuantity: QuantitySchema.optional(),
  /** POC04 - Updated quantity after the change */
  quantity: QuantitySchema.optional(),
  unitCostPrice: z.string().optional(), // POC05
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  additionalPricing: z.array(PricingInformationDetailsSchema).optional(),
  /** POC */
  productIds: LineItemIdentifiersSchema,
  /** PID, MEA, Some POC codes */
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
  notes: PurchaseOrderChangeNotesSchema.optional(),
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
 * Simplified PurchaseOrderChange schema representing the EDI 860 document
 */
export const PurchaseOrderChangeSchema = z.object({
  /** Intended purpose of the purchase order change transaction (BCH01) */
  purpose: z.enum([
    'original', // '00'
    'cancellation', // '01', '03'
    'change', // '02','04'
    'replace', // '05'
    'confirmation', // '06'
    'completion', // '53', 'CN'
  ]),
  /** Type of purchase order issued (BCH02) */
  purchaseOrderType: z.enum([
    'blanketEstimated', // 'BE'
    'blanketFirm', // 'BK'
    'dropship', // 'DS'
    'release', // 'RL'
    'rushOrder', // 'RO'
    'standalone', // 'SA'
  ]),
  /** Type of purchase order change (BCH15) */
  purchaseOrderChangeType: z
    .enum([
      'order', // 'OR'
      'productOrService', // 'PR'
    ])
    .optional(),
  /** Unique purchase order number (BCH03) */
  purchaseOrderNumber: z.string(),
  /** Date the purchase order was issued (BCH06) */
  purchaseOrderDate: z.string().date(),
  /** Date the purchase order was issued (BCH11) */
  purchaseOrderChangeDate: z.string().date(),
  /** Release number for the purchase order (BCH04) */
  releaseNumber: z.string().optional(),
  /** BCH05 */
  changeSequenceNumber: z.string().optional(),
  /** BCH08 only if used correctly */
  contractNumber: z.string().optional(),
  /** BCH14 When used to request a response to the 860 */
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
  sellersCurrency: CurrencyDetailsSchema.optional(),
  notes: PurchaseOrderChangeNotesSchema.optional(),
  paperwork: z.array(PaperworkDetailSchema).optional(),
  /** PKG */
  packaging: z.array(PackagingMarkingDetailsSchema).optional(),
  termsOfSale: PaymentTermsSchema.optional(),
  references: PurchaseOrderReferencesSchema.optional(),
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
  /** TXI */
  taxes: PurchaseOrderChangeTaxesSchema.optional(),
  /** Purchase order change line items (POC loop) */
  lineItems: z.array(PurchaseOrderChangeLineItemSchema).optional(),
});

export type PurchaseOrderChange = z.infer<typeof PurchaseOrderChangeSchema>;
export type PurchaseOrderChangeLineItem = z.infer<
  typeof PurchaseOrderChangeLineItemSchema
>;
export type PurchaseOrderReferences = z.infer<
  typeof PurchaseOrderReferencesSchema
>;
export type PurchaseOrderLineReferences = z.infer<
  typeof PurchaseOrderLineReferencesSchema
>;
export type PurchaseOrderDates = z.infer<typeof PurchaseOrderDatesSchema>;
export type PaperworkDetail = z.infer<typeof PaperworkDetailSchema>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
export type PurchaseOrderChangeNotes = z.infer<
  typeof PurchaseOrderChangeNotesSchema
>;
export type PurchaseOrderChangeTaxes = z.infer<
  typeof PurchaseOrderChangeTaxesSchema
>;
