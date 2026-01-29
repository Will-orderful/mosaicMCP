/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';
import {
  CurrencyDetailsSchema,
  LineItemIdentifiersSchema,
  NoteDetailsSchema,
  PartySchema,
  PricingInformationDetailsSchema,
  ProductAttributeDetailsSchema,
  QuantityUnitOfMeasureDetailsSchema,
} from './shared.zod';

/**
 * Simplified InventoryAdvice schema representing the EDI 846 document.
 *
 * The 846 transaction is used in two fundamentally different ways across trading partners:
 *
 * 1. **Single-Location Model**: Each reporting location (warehouse/DC) sends its own 846 document.
 *    - Warehouse identified at header level via parties.inventoryLocation
 *    - All quantities in the document are for that single location
 *    - Used by: Amazon, Wayfair, most dropship partners
 *
 * 2. **Multi-Location Model**: All locations report in a single 846 document.
 *    - Location breakdown provided at item level via quantities.locations array
 *    - Header may or may not have a location identifier
 *    - Used by: Costco, Target, some wholesale/distributor relationships
 *
 * **Dual Model Support** (Issue #1 - RESOLVED):
 * The schema supports both models through a unified structure. The `quantities.locations` array
 * is optional and customers may populate it even for single-location partners if they prefer
 * consistency in their data model.
 *
 * **Quantity Normalization**:
 * This schema normalizes different X12 patterns into a consistent structure:
 * - Standard QTY segments with qualifiers (QTY*33, QTY*QH, etc.)
 * - SDQ segments used for location quantities (SDQ02/03=location, SDQ04=quantity)
 * - SDQ segments misused for quantity types (handled via mapping) - see Issue #2 in notes/846_schema_issues.md
 * - LS/REF loop structures (REF=location identifier, QTY=quantity within loop)
 *
 * See notes/846_schema_issues.md for design decisions and known trading partner variations.
 */

export const ReferenceDetailSchema = z.object({
  /** Reference value (REF02). */
  value: z.string().optional(),
  /** Reference description (REF03). */
  description: z.string().optional(),
});

/**
 * Inventory quantities organized by type
 *
 * This normalized structure handles various X12 implementations:
 * - Standard QTY segment qualifiers (QTY*33, QTY*QH, QTY*17, etc.)
 * - SDQ segment data when misused for quantity types instead of locations
 * - LS/REF loop quantities (REF03 for location quantity)
 * - SCH segment data (quantity + availability date)
 * - DTM segments associated with quantities (DTM*169, DTM*018)
 */
export const InventoryQuantitiesSchema = z.object({
  /**
   * Location identifier code (SDQ03, SDQ23, REF02 in LS loop).
   * The code identifying the specific warehouse, store, or distribution center.
   */
  locationId: z.string(),
  type: z.enum([
    /**
     * QTY01 = 33, 17, 61, AT, V2
     *
     * Sellable inventory currently on hand. Partners use different codes for the same concept:
     * - 33 "Quantity Available for Sale": ~698k txns
     * - 17 "Quantity on Hand": ~70k txns
     * - 61 "Remaining Authorized Quantity": ~60k txns
     * - AT "Actual": ~775 txns
     * - V2 "Available Quantity": ~227 txns
     */
    'available',

    /**
     * QTY01 = 20, 74, QH, 15, 37, 78
     *
     * Inventory that cannot be sold due to quality, status, or processing state:
     * - 20 "Unusable Quantity": ~1.5k txns - defective/expired
     * - 74 "Damaged Goods": ~302 txns - physically damaged
     * - QH "Quantity on Hold": ~2k txns - reserved/quality hold
     * - 15 "Quantity in Hold Out": ~144 txns - held for inspection
     * - 37 "Work In Process": ~7k txns - manufacturing not complete
     * - 78 "Stock Transfers Out": ~144 txns - being moved between locations
     */
    'unavailable',

    /**
     * QTY01 = 29, 63, IQ
     *
     * Future/projected inventory - quantity expected to become available.
     * Used alongside 'available' to calculate ATP (Available to Promise):
     * - 29 "Projected Available Inventory": ~876 txns - forecasted availability
     * - 63 "On Order Quantity": ~1.4k txns - ordered from supplier
     * - IQ "In-Transit Quantity": ~45 txns - shipped but not received
     *
     */
    'incoming',

    /**
     * QTY01 = 27
     *
     * Quantity committed/allocated to orders but not yet shipped (~2k txns).
     * Used alongside on-hand quantities to calculate ATP: onHand - committed.
     */
    'allocated',

    /**
     * QTY01 = 70
     *
     * Maximum orderable quantity per day/order (~7.7k txns).
     * A value of 0 means no ceiling.
     */
    'maxOrderQuantity',
  ]),
  /**
   * Quantities broken down by location.
   *
   * Quantities will be aggregated by location and reported in the QTY segment via mapping.
   */
  quantity: z.string(),
  /**
   * Date when this quantity is/will be available (DTM*169, DTM*018, SCH05/06).
   * For current quantities, this may be the date the quantity was recorded.
   * For future quantities (on-order, backordered), this is the expected availability date.
   * For allocated quantities, this is the expected ship date.
   */
  availableDate: z.string().date().optional(),
});

/**
 * Header-level reference numbers.
 */
export const InventoryAdviceReferencesSchema = z.object({
  /**
   * Vendor/supplier number (REF*VR, REF*IA).
   */
  vendorNumber: ReferenceDetailSchema.optional(),

  /**
   * Batch number (REF*BT) used for Macy's.
   */
  batchNumber: ReferenceDetailSchema.optional(),

  /**
   * Department number (REF*DP).
   */
  departmentNumber: ReferenceDetailSchema.optional(),
});

/** Header-level dates. */
export const InventoryAdviceDatesSchema = z.object({
  /**
   * Date the inventory reporting period starts (DTM*090).
   */
  reportStartDate: z.string().date().optional(),

  /**
   * The date the inventory reporting period ends (DTM*091).
   */
  reportEndDate: z.string().date().optional(),
});

/**
 * Item-level date references (DTM segments in LIN loop).
 *
 * DTM01 Qualifiers found across guidelines (frequency analysis):
 */
export const InventoryItemDatesSchema = z.object({
  /**
   * Date the product will be or was discontinued (DTM*036).
   * Used by: Costco - date after which replenishment ceases
   * Note: Often described as the expiration date.
   */
  discontinueDate: z.string().date().optional(),
});

/**
 * Item-level reference numbers.
 */
export const InventoryItemReferencesSchema = z.object({
  /**
   * Product type classification (REF*PRT).
   * Categorizes the item type for the trading partner.
   * Used by: Walmart values: "Mainsite" or "Auction")
   * Used by DSCO or Rithum for the PID RETAIL_MODEL ("dropship", "marketplace", "wholesale")
   */
  productType: ReferenceDetailSchema.optional(),
});

/**
 * An inventory line item with product identification and quantity information.
 */
export const InventoryLineItemSchema = z.object({
  /** Sequential line item number (LIN01). Used for referencing specific items. */
  lineNumber: z.string().optional(),

  /** Product identification codes (LIN02-31). Multiple identification methods can be provided. */
  productIds: LineItemIdentifiersSchema,

  /** Product descriptions and attributes (PID segment). */
  productAttributes: ProductAttributeDetailsSchema.optional(),

  /**
   * Whether the item is discontinued (LIN04/05 with DP qualifier).
   * Example: Wayfair LIN04=DP, inStock or outOfStock = N and discontinued = Y
   * Also found in some DSCO or Rithum specs.
   * Hidden is used by DSCO.
   */
  itemStatus: z
    .enum(['inStock', 'outOfStock', 'discontinued', 'hidden'])
    .optional(),

  /**
   * May be found in a Spec with QTY01: 15 or simply by a discontinue or expiration date.
   */
  discontinueDate: z.string().date().optional(),

  /**
   * QTY01 = TH
   *
   * "Theoretical" or guaranteed availability - indicates the supplier guarantees
   * fulfillment regardless of actual stock levels. The quantity value is meaningless
   * (often 9999 or similar). Used for drop-ship, made-to-order, or infinite supply
   * scenarios.
   *
   * Partners: Costco, Home Depot, Lowe's, Belk, Michaels, QVC, JCPenney, Best Buy, etc.
   */
  unlimitedAvailability: z.boolean().optional(),

  /** Unit of measure for the item. */
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional(),

  /**
   * Inventory quantities with location, available date and type information.
   *
   * **Usage**:
   * - **Multi-location 846s**: Multiple entries with different locationIds
   * - **Single-location 846s**: Single or multiple entries for one location
   *
   * This structure normalizes both X12 patterns:
   * - SDQ segment data (SDQ02/03=location, SDQ04=quantity pairs)
   * - LS/REF loop data (REF=location identifier, QTY=quantity)
   *
   * Quantities will be aggregated by location and reported in the QTY segment via mapping.
   */
  inventoryQuantities: z.array(InventoryQuantitiesSchema),

  /** Unit cost price (CTP03, CTP02 = CUP). This is the default wholesale price for the item and is most common for an 846.*/
  unitCostPrice: z.string().optional(),

  /** This is used to provide additional pricing information such as retail, listCost, etc.*/
  additionalPricing: z.array(PricingInformationDetailsSchema).optional(),

  /** Item-level reference numbers. */
  references: InventoryItemReferencesSchema.optional(),

  /** Item-level notes (NTE, MSG, MTX segments). */
  notes: z
    .object({
      /** General notes or comments about the item (NTE, MSG). */
      general: NoteDetailsSchema.optional(),
    })
    .optional(),
});

/**
 * Simplified InventoryAdvice schema representing the EDI 846 document.
 */
export const InventoryAdviceSchema = z.object({
  /**
   * Purpose of the inventory report (BIA01).
   * - full: Full inventory snapshot (code '00')
   * - Incremental: Subset of inventory (code '25'). Typically used for smaller inventory updates between full feeds.
   * - change: Modification to a previously submitted report (code '04', '05', '25). Typically requires the original reportNumber.
   * -         Some partners will want full replacement while others will expect only the changes.
   */
  purpose: z.enum(['full', 'incremental', 'change']),

  /**
   * Type of inventory report being sent (BIA02).
   * Indicates what kind of inventory data is being provided and who is the source.
   *
   * BIA02 Qualifiers found across guidelines (frequency analysis):
   * - SI (Seller Inventory Report): >=20% - BabyList, Best_Buy, Logicbroker partners
   * - DD (Distributor Inventory Report): Amazon only (FLAG: single partner, <20%)
   * - MB (Manufacturer/Distributor Inventory Report): Chewy only (FLAG: single partner, <20%)
   * - TC (Physical Inventory Request): AAFES only (FLAG: single partner, <20%)
   *
   * Mapping: All codes (SI, DD, MB) map to `sellerInventory` as they represent the same
   * business concept in the 846 context.
   */
  reportType: z.enum(['sellerInventory']),

  /** Unique identifier for this inventory report (BIA03). Assigned by the sender. */
  reportNumber: z.string(),

  /** Date and time the inventory report was created or the inventory snapshot was taken (BIA04). */
  reportDate: z.string().date(),

  /**
   * Parties involved in the inventory report (N1 loop).
   * For single-location 846s, inventoryLocation identifies which warehouse this report covers.
   * For multi-location 846s, locations are specified at the item level instead.
   */
  parties: z
    .object({
      /**
       * The warehouses, distribution centers, or locations reporting inventory (N1*WH, N1*RL, N1*SF).
       * For single-location 846 model, this identifies the specific location covered by the entire report
       * and only contains 1 location address.
       * Not likely used for multi-location 846 model.
       */
      inventoryLocation: PartySchema.optional(),

      /**
       * The buyer/retailer receiving the inventory report (N1*BY, N1*TO).
       * The party requesting or receiving the inventory information.
       * Note: Walmart uses N1*TO (Message To) for destination party.
       *       Rithum uses REF*IO (Inbound/Outbound Party) for the Merchant/buyer ID
       */
      buyer: PartySchema.optional(),

      /**
       * The supplier/seller providing inventory information (N1*SE, N1*SU, N1*VN, Target: DS).
       * The party whose inventory is being reported.
       */
      supplier: PartySchema.optional(),
    })
    .optional(),

  /** Header-level reference numbers for the inventory report. */
  references: InventoryAdviceReferencesSchema.optional(),

  /** Header-level dates for the inventory report. */
  dates: InventoryAdviceDatesSchema.optional(),

  /**
   * Currency code (CUR segment).  Often found in the Line level but we can use the header level for consistency.
   *  If we determine we need granular item lev4el currencies we'll add them later. Only used when item cost is provided.
   */
  sellersCurrency: CurrencyDetailsSchema.optional(),

  /** Header-level notes and messages. */
  notes: z
    .object({
      /** General notes or comments about the inventory report (NTE, MSG). */
      general: NoteDetailsSchema.optional(),
    })
    .optional(),

  /** List of inventory items being reported. */
  lineItems: z.array(InventoryLineItemSchema),
});

export type InventoryAdvice = z.infer<typeof InventoryAdviceSchema>;
export type InventoryLineItem = z.infer<typeof InventoryLineItemSchema>;
export type InventoryQuantities = z.infer<typeof InventoryQuantitiesSchema>;
export type InventoryAdviceReferences = z.infer<
  typeof InventoryAdviceReferencesSchema
>;
export type InventoryAdviceDates = z.infer<typeof InventoryAdviceDatesSchema>;
export type InventoryItemDates = z.infer<typeof InventoryItemDatesSchema>;
export type InventoryItemReferences = z.infer<
  typeof InventoryItemReferencesSchema
>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
