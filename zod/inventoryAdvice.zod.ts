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
 *    - Warehouse identified at header level via parties.reportingLocation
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
 * Schedule quantity with unit of measure and availability date.
 *
 * This structure combines quantity and date information, representing:
 * - QTY segment data (quantity value and unit of measure)
 * - SCH segment data (scheduled quantity with availability date)
 * - DTM segment data associated with quantities (DTM*169, DTM*018)
 *
 * Used throughout the quantities structure to provide both quantity and date
 * information in a single object, eliminating the need for separate date handling.
 */
export const ScheduleQuantitySchema = z.object({
  /** Quantity value (QTY02, SCH01/02). */
  value: z.string(),

  /** Unit of measure (QTY03). */
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional(),

  /**
   * Date when this quantity is/will be available (DTM*169, DTM*018, SCH05/06).
   * For current quantities, this may be the date the quantity was recorded.
   * For future quantities (on-order, backordered), this is the expected availability date.
   * For allocated quantities, this is the expected ship date.
   */
  availableDate: z.string().optional(),
});

/**
 * Quantity detail for a specific location.
 *
 * Used when inventory is reported by location within a single 846 document.
 * This structure normalizes:
 * - SDQ segment data (SDQ02/03=location type/code, SDQ04+=quantity pairs)
 * - LS/REF loop data (REF*WS=warehouse ID, REF03=quantity within loop)
 *
 * SDQ02 (Location Qualifier) found across guidelines:
 * - 54 (Warehouse): Target - identifies vendor warehouse (>=20%)
 * - 92 (Assigned by Buyer): Amazon - buyer-assigned warehouse code (>=20%)
 * - 91 (Assigned by Seller): Walmart - vendor ship node ID
 *
 * LS/REF Loop usage:
 * - Costco uses LS loop with REF*WS (Warehouse Storage Location) where:
 *   - REF02 = warehouse ID
 *   - REF03 = quantity on-hand at that warehouse
 *   - DTM*018 in loop = next availability date for that warehouse
 *
 * Note: Target misuses SDQ for quantity TYPES (SDQ03=AVAIL, SDQ06=ALLOC, SDQ09=HOLD) instead of locations.
 * See Issue #2 in notes/846_schema_issues.md.
 *
 * Dates for quantities are now included in the ScheduleQuantity objects within quantities.
 */
export const LocationQuantitySchema = z.object({
  /**
   * Location identifier code (SDQ03, SDQ23, REF02 in LS loop).
   * The code identifying the specific warehouse, store, or distribution center.
   * Used by: Amazon (SDQ03), Target (SDQ23), Costco (REF02 in LS loop)
   */
  locationId: z.string(),

  /**
   * Inventory quantities at this specific location.
   * Each quantity type can include both value and available date (Schedule object).
   */
  quantities: z.object({
    /** The most widely used Location specific quantity. */
    available: ScheduleQuantitySchema.optional(),
    unavailable: ScheduleQuantitySchema.optional(),
    allocated: ScheduleQuantitySchema.optional(),
    onHold: ScheduleQuantitySchema.optional(),
    backordered: ScheduleQuantitySchema.optional(),
    onOrder: ScheduleQuantitySchema.optional(),
    inTransit: ScheduleQuantitySchema.optional(),
    damaged: ScheduleQuantitySchema.optional(),
    returned: ScheduleQuantitySchema.optional(),
    theoretical: ScheduleQuantitySchema.optional(),
    adjusted: ScheduleQuantitySchema.optional(),
  }),
});

/**
 * Inventory quantities organized by type with location breakdown.
 *
 * This structure represents an ERP/inventory record where:
 * - Total quantities across all locations are in the top-level quantity fields
 * - Individual location quantities are in the locations array
 * - Each quantity is a Schedule object that can include both value and available date
 *
 * This normalized structure handles various X12 implementations:
 * - Standard QTY segment qualifiers (QTY*33, QTY*QH, QTY*17, etc.)
 * - SDQ segment data when misused for quantity types instead of locations
 * - LS/REF loop quantities (REF03 for location quantity)
 * - SCH segment data (quantity + availability date)
 * - DTM segments associated with quantities (DTM*169, DTM*018)
 *
 * QTY01 Qualifiers found across guidelines (frequency analysis):
 *
 * **>=20% (Include):**
 * - 33 (Quantity Available for Sale): Universal - BabyList, Best_Buy, Chewy
 *
 * **<20% (Flag for review):**
 * - QH (Quantity on Hand): Most partners
 * - 17 (Quantity on Hand): Walmart - alternative to QH
 * - 20 (Unusable Quantity): Costco - damaged/held inventory
 * - 61 (Remaining Authorized): Costco - maps to available
 * - TH (Theoretical): Costco - supplier guarantee
 * - A5 (Adjusted Quantity): Walmart - for delta/change feeds
 *
 * Trading partner variability is handled via data mapping to this consistent structure.
 */
export const InventoryQuantitiesSchema = z.object({
  /**
   * Quantity available for sale/allocation or Stock quantity (QTY*33, QTY*61, SDQ "AVAIL").
   * Inventory that can be allocated to orders. This is typically on-hand
   * minus any reserved, damaged, or held inventory.
   *
   * This is the standard quantity used by most partners and sometimes referred to as on-hand quantity.
   */
  available: ScheduleQuantitySchema.optional(),

  /**
   * Quantity currently unavailable (QTY*20).
   * Inventory that is on-hand but cannot be sold (damaged, held, QC, etc.).
   * Used by: Costco (FLAG: single partner in sample, <20%)
   */
  unavailable: ScheduleQuantitySchema.optional(),

  /**
   * Quantity reserved/committed/allocated for orders (QTY*QC, QTY*39, SDQ "ALLOC").
   * Inventory allocated to pending orders but not yet shipped.
   * Used by: Target (SDQ06="ALLOC" - FLAG: SDQ misuse pattern)
   */
  allocated: ScheduleQuantitySchema.optional(),

  /**
   * Quantity on hold (SDQ "HOLD").
   * Inventory temporarily held and not available for orders.
   * Used by: Target (SDQ09="HOLD" - FLAG: SDQ misuse pattern)
   */
  onHold: ScheduleQuantitySchema.optional(),

  /**
   * Quantity on backorder (QTY*BO).
   * Customer orders that cannot be fulfilled from current inventory.
   */
  backordered: ScheduleQuantitySchema.optional(),

  /**
   * Quantity on order from supplier (QTY*02, QTY*QO).
   * Inventory ordered but not yet received at the reporting location.
   */
  onOrder: ScheduleQuantitySchema.optional(),

  /**
   * Quantity in transit (QTY*IQ).
   * Inventory shipped but not yet received at the reporting location.
   */
  inTransit: ScheduleQuantitySchema.optional(),

  /**
   * Quantity damaged (QTY*74).
   * Inventory identified as damaged and not saleable.
   */
  damaged: ScheduleQuantitySchema.optional(),

  /**
   * Quantity returned (QTY*41).
   * Inventory returned from customers awaiting processing.
   */
  returned: ScheduleQuantitySchema.optional(),

  /**
   * Theoretical/guaranteed quantity (QTY*TH).
   * Supplier-guaranteed fulfillment quantity regardless of actual stock.
   * Used by: Costco (FLAG: single partner, <20%)
   * Note: When TH is used, supplier guarantees they can fulfill orders regardless of reported quantity.
   */
  theoretical: ScheduleQuantitySchema.optional(),

  /**
   * Adjusted quantity (QTY*A5).
   * Used for incremental updates - positive values add, negative values subtract.
   * Used by: Walmart with BIA01='04' (Change) purpose code.
   */
  adjusted: ScheduleQuantitySchema.optional(),

  /**
   * Quantities broken down by location (optional).
   *
   * **Usage**:
   * - **Multi-location 846s**: Required - provides per-location breakdown
   * - **Single-location 846s**: Optional - customers may populate even if partner doesn't require it
   *
   * Customers can choose to always populate this field for consistency in their data model,
   * even for single-location partners (using a single entry).
   *
   * This structure normalizes both X12 patterns:
   * - SDQ segment data (SDQ02/03=location, SDQ04=quantity pairs)
   * - LS/REF loop data (REF=location identifier, QTY=quantity)
   */
  locations: z.array(LocationQuantitySchema).optional(),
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
  reportStartDate: z.string().optional(),

  /**
   * The date the inventory reporting period ends (DTM*091).
   */
  reportEndDate: z.string().optional(),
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
   * Note: Per Costco guideline, must be included in all subsequent updates for discontinued items.
   */
  discontinueDate: z.string().date().optional(),

  /**
   * Product expiration date (DTM*036 with perishable context).
   * For perishable goods - shelf life expiration.
   * Note: Same qualifier as discontinueDate - context determines meaning.
   */
  expirationDate: z.string().date().optional(),
});

/**
 * Item-level reference numbers.
 */
export const InventoryItemReferencesSchema = z.object({
  /**
   * Lot or batch number (REF*LT). Sometimes found in the LIN segment.
   * For tracking specific production lots.
   */
  lotNumber: ReferenceDetailSchema.optional(),

  /**
   * Serial number (REF*SE). Sometimes found in the LIN segment.
   * For serialized inventory.
   */
  serialNumber: ReferenceDetailSchema.optional(),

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
   * Inventory quantities organized by type with location breakdown.
   *
   * This structure represents an ERP/inventory record where:
   * - Total quantities across all locations are in the top-level quantity fields
   * - Individual location quantities are in the locations array
   * - Each quantity can include both a value and an available date (Schedule object)
   *
   * For single-location 846s, the top-level quantities represent that single location.
   * For multi-location 846s, the top-level quantities may be aggregated totals with per-location breakdown in locations.
   *
   * This structure normalizes both X12 patterns:
   * - SDQ segment data (SDQ02/03=location, SDQ04=quantity pairs)
   * - LS/REF loop data (REF=location identifier, QTY=quantity)
   *
   * For partners who misuse SDQ for quantity types instead of locations (e.g., Target),
   * that data is normalized into the quantities object instead.
   */
  quantities: InventoryQuantitiesSchema.optional(),

  /** Unit cost price (CTP03, CTP02 = CUP). This is the default wholesale price for the item and is most common for an 846.*/
  unitCostPrice: z.string().optional(),

  /** This is used to provide additional pricing information such as retail, listCost, etc.*/
  additionalPricing: z.array(PricingInformationDetailsSchema).optional(),

  /**
   * Item-level date references (DTM segments in LIN loop).
   * Note: Quantity-specific dates are now in the ScheduleQuantity objects within quantities.
   * This dates object is for non-quantity-related dates (e.g., discontinueDate, lastReceivedDate).
   */
  dates: InventoryItemDatesSchema.optional(),

  /** Item-level reference numbers. */
  references: InventoryItemReferencesSchema.optional(),

  /** Item-level notes (NTE, MSG, MTX segments). */
  notes: NoteDetailsSchema.optional(),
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
  purpose: z.enum(['full', 'Incremental', 'change']),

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
   * For single-location 846s, reportingLocation identifies which warehouse this report covers.
   * For multi-location 846s, locations are specified at the item level instead.
   *
   * N103 (Identification Code Qualifier) found across guidelines:
   * - 92 (Assigned by Buyer or Buyer's Agent): Amazon - buyer-assigned codes
   * - 54 (Warehouse): Target - warehouse identifier
   *
   * N101 (Entity Identifier Code) values vary by partner. Common codes:
   * - WH (Warehouse): Most dropship partners
   * - ZZ (Mutually Defined): Amazon
   * - SU (Supplier/Manufacturer): Walmart
   * - BY (Buyer): Common for receiving party
   */
  parties: z
    .object({
      /**
       * The warehouses, distribution centers, or locations reporting inventory (N1*WH, N1*RL, N1*SF).
       * For single-location 846 model, this identifies the specific location covered by the entire report
       * and only contains 1 location address.
       * For multi-location 846 model, this identifies the locations reporting inventory and contains multiple location addresses.
       */
      reportingLocation: PartySchema.optional(),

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
export type LocationQuantity = z.infer<typeof LocationQuantitySchema>;
export type ScheduleQuantity = z.infer<typeof ScheduleQuantitySchema>;
export type InventoryAdviceReferences = z.infer<
  typeof InventoryAdviceReferencesSchema
>;
export type InventoryAdviceDates = z.infer<typeof InventoryAdviceDatesSchema>;
export type InventoryItemDates = z.infer<typeof InventoryItemDatesSchema>;
export type InventoryItemReferences = z.infer<
  typeof InventoryItemReferencesSchema
>;
export type ReferenceDetail = z.infer<typeof ReferenceDetailSchema>;
