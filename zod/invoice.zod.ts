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
  value: z
    .string()
    .optional()
    .meta({ description: 'The reference identifier value' }),
  description: z.string().optional().meta({
    description: 'Additional description or context for the reference',
  }),
});

export const InvoiceReferencesSchema = z.object({
  /** REF*CO */
  customerOrderNumber: ReferenceDetailSchema.optional().meta({
    description: 'Customer-assigned order number',
  }),
  /** REF*19 */
  divisionId: ReferenceDetailSchema.optional().meta({
    description: 'Business division identifier',
  }),
  /** REF*DP */
  departmentNumber: ReferenceDetailSchema.optional().meta({
    description: 'Department number within the organization',
  }),
  /** REF*[IA, VR] */
  vendorNumber: ReferenceDetailSchema.optional().meta({
    description: 'Vendor or supplier identifier',
  }),
  /** REF*MR */
  promotionNumber: ReferenceDetailSchema.optional().meta({
    description: 'Promotional campaign or deal identifier',
  }),
  /** REF*GK */
  thirdPartyReferenceNumber: ReferenceDetailSchema.optional().meta({
    description: 'Reference number from a third-party system',
  }),
  /**
   * REF*[IV, GK] Used for Credit Invoices to provide the original
   * Invoice number being credited
   */
  relatedInvoiceNumber: ReferenceDetailSchema.optional().meta({
    description:
      'Original invoice number being credited, used for credit invoices',
  }),
  /**
   * REF*[RZ, BB, Fastenal-OQ]
   * May be a remittance authorization number from a 180 transaction etc.
   */
  returnAuthorizationNumber: ReferenceDetailSchema.optional().meta({
    description: 'Return merchandise authorization (RMA) number',
  }),
  /** REF*JB */
  jobNumber: ReferenceDetailSchema.optional().meta({
    description: 'Job or project number',
  }),
  /** 'CAD: BM'. Could be re-used for code 'UCB' VICS Bill of Lading Number */
  billOfLadingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Bill of lading number for the shipment',
  }),
  /** 'CAD: CN' */
  proNumber: ReferenceDetailSchema.optional().meta({
    description: 'Progressive or PRO number from the carrier',
  }),
  /** 'CAD: 2I' */
  trackingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Shipment tracking number',
  }),
  /** 'CAD: SI' */
  shipmentId: ReferenceDetailSchema.optional().meta({
    description: 'Unique shipment identifier',
  }),
});

/**
 * ISS - Needed when the total cartons are pallets from the shipments is requested.
 * When the count of items shipped like total eaches is requested we can calculate
 * by summing all quantities in the IT1.
 */
export const InvoiceCarrierWeightDetailsSchema =
  CarrierWeightDetailsSchema.extend({
    /** ISS01 - ladingQuantity is the unit count based on the packageForm. */
    ladingQuantity: z.string().optional().meta({
      description:
        'Unit count based on the package form (e.g., number of cartons or pallets)',
    }),
  });

export const InvoiceLineItemReferencesSchema = z.object({
  /** RZ */
  returnAuthorizationNumber: ReferenceDetailSchema.optional().meta({
    description: 'Return merchandise authorization number',
  }),
  /** BM */
  billOfLadingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Bill of lading number for this line item',
  }),
  /** CN */
  proNumber: ReferenceDetailSchema.optional().meta({
    description: 'PRO number from the carrier',
  }),
  /** 2I */
  trackingNumber: ReferenceDetailSchema.optional().meta({
    description: 'Tracking number for this line item',
  }),
  /** SI */
  shipmentId: ReferenceDetailSchema.optional().meta({
    description: 'Shipment identifier for this line item',
  }),
});

/** IT1 loop */
export const InvoiceLineItemSchema = z.object({
  /**
   * 'purchaseOrderLineNumber' is our own invention and doesn't map to an X12 field. This refers
   * to the zero-indexed position of the item in the original Purchase Order line items array.
   */
  purchaseOrderLineId: z.string().optional().meta({
    description: 'Line item identifier from the original purchase order',
  }),
  quantityInvoiced: QuantitySchema.meta({
    description: 'Quantity being invoiced for this line item',
  }),
  unitPrice: z // IT104
    .string()
    .meta({ description: 'Unit price for the item' }),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional().meta({
    description: 'Basis on which the unit price is calculated',
  }),
  productIds: LineItemIdentifiersSchema.meta({
    description:
      'Product identification codes such as UPC, SKU, or vendor item number',
  }),
  /** PID */
  productAttributes: ProductAttributeDetailsSchema.optional().meta({
    description: 'Product attributes such as color, size, and description',
  }),
  /** product/service ID qualifier 'CH' */
  countryOfOrigin: z.string().optional().meta({
    description: 'Country where the product was manufactured',
  }),
  /** product/service ID qualifier 'LT' */
  lotNumber: z
    .string()
    .optional()
    .meta({ description: 'Lot or batch number for the product' }),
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
  references: InvoiceLineItemReferencesSchema.optional().meta({
    description: 'Reference numbers for this line item',
  }),
  /** SAC loop - when SAC01 = 'A' */
  allowances: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
    description: 'Allowances or discounts for this line item',
  }),
  /** SAC loop - when SAC01 = 'C' */
  charges: z
    .array(ServicePromotionAllowanceOrChargeSchema)
    .optional()
    .meta({ description: 'Additional charges for this line item' }),
  carrierDetails: z
    .object({
      /** CAD */
      routing: z
        .array(RoutingDetailsSchema)
        .optional()
        .meta({ description: 'Carrier routing information' }),
    })
    .optional()
    .meta({
      description: 'Carrier and shipping details for this line item',
    }),
  /** SLN loop */
  sublineItems: z.array(SublineItemDetailsSchema).optional().meta({
    description: 'Subline items for component or kit details',
  }),
  /** IT3 loop */
  additionalQuantities: z
    .object({
      /** IT302 is the unit of measure. The quantity will map to IT301 or IT304 depending on context. The IT303 is set by context of the quantity type. */
      shipped: QuantitySchema.optional().meta({
        description: 'Quantity shipped for this line item',
      }), // SJ
      partialShipment: QuantitySchema.optional().meta({
        description:
          'Quantity partially shipped, including prior shipments, split shipments, or scheduled shipments',
      }), // PR, CP, BP, SS, PT, PL, ST
      backOrdered: QuantitySchema.optional().meta({
        description:
          'Quantity on backorder that will be fulfilled in a future shipment',
      }), // BO, BK, BM
      unavailable: QuantitySchema.optional().meta({
        description:
          'Quantity unavailable due to being out of stock, discontinued, or otherwise not available',
      }), // OR, DS, UN
      canceled: QuantitySchema.optional().meta({
        description:
          'Quantity canceled by the buyer or seller, including items deleted or discontinued from the order',
      }), // IC, CU, CK, DE
      substitution: QuantitySchema.optional().meta({
        description: 'Quantity substituted with an alternate product',
      }), // IS
      overShipment: QuantitySchema.optional().meta({
        description: 'Quantity shipped in excess of the ordered quantity',
      }), // CM
    })
    .optional()
    .meta({
      description:
        'Additional quantity details beyond the invoiced quantity, such as shipped, backordered, canceled, or substituted quantities',
    }),
});

/** TXI */
export const InvoiceTaxesSchema = z.object({
  /** TXI01 'BE' */
  harmonizedSalesTax: TaxDetailsSchema.optional().meta({
    description: 'Harmonized sales tax (HST) information',
  }),
  /** TXI01 'GS' */
  goodsAndServicesTax: TaxDetailsSchema.optional().meta({
    description: 'Goods and services tax (GST) information',
  }),
  /** TXI01 'SP' */
  stateProvincialTax: TaxDetailsSchema.optional().meta({
    description: 'State or provincial sales tax information',
  }),
  /** TXI01 'PG' */
  stateProvincialGoodsTax: TaxDetailsSchema.optional().meta({
    description: 'State or provincial goods tax information',
  }),
  /** TXI01 'SL', 'LS' */
  localTax: TaxDetailsSchema.optional().meta({
    description: 'Local tax information',
  }),
});

/**
 * BIG
 *
 * BIG01 The ERP Invoice date is not always the same as the EDI date so we need to pass it.
 * BIG03 PO Date can be pulled from the 850
 * BIG07 CN vs CT (credit vs cost invoice) can be determined based on other data,
 * e.g. are there line items & is the invoice total positive or negative
 */
export const InvoiceSchema = z
  .object({
    invoiceDate: z // BIG01 - SOR Invoice Date
      .string()
      .date()
      .meta({ description: 'Date the invoice was issued' }),
    invoiceNumber: z.string().meta({
      description: 'Unique invoice number assigned by the seller', // BIG02
    }),
    purchaseOrderNumber: z // BIG04
      .string()
      .meta({ description: 'Purchase order number being invoiced' }),
    releaseNumber: z.string().optional().meta({
      description: 'Release number for blanket or contract orders',
    }),
    notes: z
      .object({
        general: NoteDetailsSchema.optional().meta({
          description: 'General notes or comments',
        }),
      })
      .optional()
      .meta({ description: 'Notes and comments for the invoice' }),
    /**
     * Currency code (CUR segment). Will also map to LineItems when applicable.
     * If we determine we need granular item level currencies we'll add them later.
     */
    buyersCurrency: CurrencyDetailsSchema.optional().meta({
      description: 'Currency used by the buyer',
    }),
    sellersCurrency: CurrencyDetailsSchema.optional().meta({
      description: 'Currency used by the seller',
    }),
    references: InvoiceReferencesSchema.optional().meta({
      description: 'Reference numbers associated with the invoice',
    }),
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
          .meta({ description: 'Date the goods were delivered' }),
      })
      .optional()
      .meta({
        description: 'Important dates such as ship date and delivery date',
      }),
    /**
     * N1 loop
     *
     * The ship to address won't always be on the 850, which might reference the receiving
     * party by something like store ID / gln number
     */
    parties: z
      .object({
        /** Buyer company name (N1 segment, BY) */
        buyer: PartySchema.optional().meta({
          description: 'Buying party who purchased the goods',
        }),
        /** Ship-to location (N1 segment, ST) */
        shipTo: PartySchema.optional().meta({
          description: 'Ship-to location where goods were delivered',
        }),
        /** Bill-to location (N1 segment, BT) */
        billTo: PartySchema.optional().meta({
          description: 'Bill-to location for invoicing',
        }),
        /** N101*RI or PER01*AR also know as Remit To or Payee */
        accountsReceivable: PartySchema.optional().meta({
          description: 'Remit-to or payee party for payment',
        }),
        /** N101*15 or PER01*AP the Payer for credits */
        accountsPayable: PartySchema.optional().meta({
          description: 'Payer party, used for credit invoices',
        }),
      })
      .optional()
      .meta({
        description:
          'Parties involved in the invoice transaction. Includes contact information where available',
      }),
    termsOfSale: PaymentTermsSchema.optional().meta({
      description: 'Payment terms and conditions',
    }),
    carrierDetails: z
      .object({
        /** ISS */
        quantityAndWeight: z
          .array(InvoiceCarrierWeightDetailsSchema)
          .optional()
          .meta({
            description: 'Quantity and weight details for the shipment',
          }),
        /** CAD */
        routing: z.array(RoutingDetailsSchema).optional().meta({
          description: 'Carrier routing and transportation details',
        }),
        /** CAD, ISS */
        equipment: EquipmentDetailsSchema.optional().meta({
          description: 'Equipment details such as trailer information',
        }),
        /** FOB */
        freeOnBoard: z.array(FOBDetailsSchema).optional().meta({
          description: 'FOB (Free on Board) terms and conditions',
        }),
      })
      .optional()
      .meta({
        description: 'Carrier and shipping details for the invoice',
      }),
    /** IT1 loop */
    lineItems: z
      .array(InvoiceLineItemSchema)
      .meta({ description: 'Line items included in the invoice' }),
    /** TDS01 */
    invoiceTotal: z
      .string()
      .optional()
      .meta({ description: 'Total amount of the invoice' }),
    /** TDS02 - amount used to calculate terms discount amount. */
    invoiceSalesTotal: z.string().optional().meta({
      description: 'Sales total used to calculate terms discount amount',
    }),
    /** TDS04 - TDS03 = TDS01 - TDS04 */
    invoiceTermsDiscount: z.string().optional().meta({
      description: 'Terms discount amount applied to the invoice',
    }),
    /** TXI */
    taxes: InvoiceTaxesSchema.optional().meta({
      description: 'Tax information for the invoice',
    }),
    /** SAC loop */
    allowances: z
      .array(ServicePromotionAllowanceOrChargeSchema)
      .optional()
      .meta({
        description: 'Allowances or discounts applied to the invoice',
      }),
    charges: z.array(ServicePromotionAllowanceOrChargeSchema).optional().meta({
      description: 'Additional charges applied to the invoice',
    }),

    /** SAC loop - when SAC01 = 'P'
     * Keeping out of the schema for now. Only 1 TP seems to use it and data analysis shows it's not used consistently.
     * We likely will be able to map it based on the SAC02 but need customer input to validate first */
    // promotions: z.array(ServicePromotionAllowanceOrChargeSchema).optional(),
  })
  .meta({ title: 'InvoiceSchema' });

export type SimplifiedInvoice = z.infer<typeof InvoiceSchema>;
export type InvoiceLineItem = z.infer<typeof InvoiceLineItemSchema>;
export type InvoiceReferences = z.infer<typeof InvoiceReferencesSchema>;
export type InvoiceCarrierWeightDetails = z.infer<
  typeof InvoiceCarrierWeightDetailsSchema
>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
export type InvoiceTaxes = z.infer<typeof InvoiceTaxesSchema>;
