/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  CarrierWeightDetailsSchema,
  CurrencyDetailsSchema,
  EquipmentDetailsSchema,
  FOBDetailsSchema,
  LineItemIdentifiersSchema,
  NoteDetailsSchema,
  PartySchema,
  PaymentTermsSchema,
  PhysicalDetailsSchema,
  ProductAttributeDetailsSchema,
  QuantitySchema,
  RoutingDetailsSchema,
  ServicePromotionAllowanceOrChargeSchema,
  SublineItemDetailsSchema,
  TaxDetailsSchema,
  UnitPriceBasisDetailsSchema,
} from './shared.zod';

export const ReferenceDetailSchema = z.object({
  value: z.string().optional(),
  description: z.string().optional(),
});

export const InvoiceReferencesSchema = z.object({
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional(),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional(),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional(),
  /** REF*[IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional(),
  /** REF*MR */
  promotionNumber: ReferenceDetailSchema.optional(),
  /** REF*GK */
  thirdPartyReferenceNumber: ReferenceDetailSchema.optional(),
  /**
   * REF*[IV, GK] Used for Credit Invoices to provide the original
   * Invoice number being credited
   */
  relatedInvoiceNumber: ReferenceDetailSchema.optional(),
  /**
   * REF*[RZ, BB, Fastenal-OQ]
   * May be a remittance authorization number from a 180 transaction etc.
   */
  returnAuthorizationNumber: ReferenceDetailSchema.optional(),
  /** REF*JB */
  jobNumber: ReferenceDetailSchema.optional(),
  /** 'CAD: BM'. Could be re-used for code 'UCB' VICS Bill of Lading Number */
  billOfLadingNumber: ReferenceDetailSchema.optional(),
  /** 'CAD: CN' */
  proNumber: ReferenceDetailSchema.optional(),
  /** 'CAD: 2I' */
  trackingNumber: ReferenceDetailSchema.optional(),
  /** 'CAD: SI' */
  shipmentId: ReferenceDetailSchema.optional(),
});

/**
 * ISS - Needed when the total cartons are pallets from the shipments is requested.
 * When the count of items shipped like total eaches is requested we can calculate
 * by summing all quantities in the IT1.
 */
export const InvoiceCarrierWeightDetailsSchema =
  CarrierWeightDetailsSchema.extend({
    /** ISS01 - ladingQuantity is the unit count based on the packageForm. */
    ladingQuantity: z.string().optional(),
  });

export const InvoiceLineItemReferencesSchema = z.object({
  /** RZ */
  returnAuthorizationNumber: ReferenceDetailSchema.optional(),
  /** BM */
  billOfLadingNumber: ReferenceDetailSchema.optional(),
  /** CN */
  proNumber: ReferenceDetailSchema.optional(),
  /** 2I */
  trackingNumber: ReferenceDetailSchema.optional(),
  /** SI */
  shipmentId: ReferenceDetailSchema.optional(),
});

/** IT1 loop */
export const InvoiceLineItemSchema = z.object({
  /**
   * 'purchaseOrderLineNumber' is our own invention and doesn't map to an X12 field. This refers
   * to the zero-indexed position of the item in the original Purchase Order line items array.
   */
  purchaseOrderLineId: z.string().optional(),
  quantityInvoiced: QuantitySchema,
  unitPrice: z.string(), // IT104
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  productIds: LineItemIdentifiersSchema,
  /** PID */
  productAttributes: ProductAttributeDetailsSchema.optional(),
  /** product/service ID qualifier 'CH' */
  countryOfOrigin: z.string().optional(),
  /** product/service ID qualifier 'LT' */
  lotNumber: z.string().optional(),
  /**
   * PO4 - outer and inner can be combined to a single PO4
   * dimensions should be defined from the outer when combining.
   * PO401 has a value or is empty in some cases
   */
  outerPack: PhysicalDetailsSchema.optional(),
  /** PO414 has a value */
  innerPack: PhysicalDetailsSchema.optional(),
  references: InvoiceLineItemReferencesSchema.optional(),
  /** SAC loop - when SAC01 = 'A' */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  /** SAC loop - when SAC01 = 'C' */
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  carrierDetails: z
    .object({
      /** CAD */
      routing: z.array(RoutingDetailsSchema).optional(),
    })
    .optional(),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional(),
});

/** TXI */
export const InvoiceTaxesSchema = z.object({
  /** TXI01 'BE' */
  harmonizedSalesTax: TaxDetailsSchema.optional(),
  /** TXI01 'GS' */
  goodsAndServicesTax: TaxDetailsSchema.optional(),
  /** TXI01 'SP' */
  stateProvincialTax: TaxDetailsSchema.optional(),
  /** TXI01 'PG' */
  stateProvincialGoodsTax: TaxDetailsSchema.optional(),
  /** TXI01 'SL', 'LS' */
  localTax: TaxDetailsSchema.optional(),
});

export const InvoiceSchema = z.object({
  /**
   * BIG
   *
   * BIG01 The ERP Invoice date is not always the same as the EDI date so we need to pass it.
   * BIG03 PO Date can be pulled from the 850
   * BIG07 CN vs CT (credit vs cost invoice) can be determined based on other data,
   * e.g. are there line items & is the invoice total positive or negative
   */
  invoiceDate: z.string().date(), // BIG01 - SOR Invoice Date
  invoiceNumber: z.string(), // BIG02
  purchaseOrderNumber: z.string(), // BIG04
  releaseNumber: z.string().optional(),
  notes: z
    .object({
      general: NoteDetailsSchema.optional(),
    })
    .optional(),
  /**
   * Currency code (CUR segment). Will also map to LineItems when applicable.
   * If we determine we need granular item level currencies we'll add them later.
   */
  buyersCurrency: CurrencyDetailsSchema.optional(),
  sellersCurrency: CurrencyDetailsSchema.optional(),
  references: InvoiceReferencesSchema.optional(),
  dates: z
    .object({
      shipDate: z.string().date().optional(), // 011
      deliveryDate: z.string().date().optional(), // 017, 067
    })
    .optional(),
  /**
   * N1 loop
   *
   * The ship to address won't always be on the 850, which might reference the receiving
   * party by something like store ID / gln number
   */
  parties: z
    .object({
      /** Buyer company name (N1 segment, BY) */
      buyer: PartySchema.optional(),
      /** Ship-to location (N1 segment, ST) */
      shipTo: PartySchema.optional(),
      /** Bill-to location (N1 segment, BT) */
      billTo: PartySchema.optional(),
      /** N101*RI or PER01*AR also know as Remit To or Payee */
      accountsReceivable: PartySchema.optional(),
      /** N101*15 or PER01*AP the Payer for credits */
      accountsPayable: PartySchema.optional(),
    })
    .optional(),
  termsOfSale: PaymentTermsSchema.optional(),
  carrierDetails: z
    .object({
      /** ISS */
      quantityAndWeight: z.array(InvoiceCarrierWeightDetailsSchema).optional(),
      /** CAD */
      routing: z.array(RoutingDetailsSchema).optional(),
      /** CAD, ISS */
      equipment: EquipmentDetailsSchema.optional(),
      /** FOB */
      freeOnBoard: z.array(FOBDetailsSchema).optional(),
    })
    .optional(),
  /** IT1 loop */
  lineItems: z.array(InvoiceLineItemSchema),
  /** TDS01 */
  invoiceTotal: z.string().optional(),
  /** TDS02 - amount used to calculate terms discount amount. */
  invoiceSalesTotal: z.string().optional(),
  /** TDS04 - TDS03 = TDS01 - TDS04 */
  invoiceTermsDiscount: z.string().optional(),
  /** TXI */
  taxes: InvoiceTaxesSchema.optional(),
  /** SAC loop */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
});

export type SimplifiedInvoice = z.infer<typeof InvoiceSchema>;
export type InvoiceLineItem = z.infer<typeof InvoiceLineItemSchema>;
export type InvoiceReferences = z.infer<typeof InvoiceReferencesSchema>;
export type InvoiceCarrierWeightDetails = z.infer<
  typeof InvoiceCarrierWeightDetailsSchema
>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
export type InvoiceTaxes = z.infer<typeof InvoiceTaxesSchema>;
