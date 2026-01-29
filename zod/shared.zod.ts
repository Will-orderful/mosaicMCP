/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';

export const QuantityUnitOfMeasureDetailsSchema = z
  .enum([
    'assembly', // AY
    'assortment', // AS
    'bag', // BG
    'bale', // BA
    'ball',
    'bar', // BI
    'barrel', // BR
    'belt',
    'bin', // 2W
    'block', // BL
    'boardFeet', // BF
    'bolt', // BM
    'book', // BK
    'bottle', // BO
    'box', // BX
    'bulk', // BN
    'bundle', // BD
    'bushel', // BU
    'cake', // KA
    'can', // CN
    'card', // CG
    'carton', // CT
    'cartridge', // CQ
    'case', // CA
    'cassette', // CS
    'celcius', // CE
    'cell',
    'centigram', // AF
    'centiliter', // C3
    'centimeter', // CM
    'coil', // CX
    'combo',
    'cone', // CJ
    'container',
    'count', // 1N
    'cover', // CV
    'display', // DS
    'dozen', // DZ
    'drum', // DR
    'each', // EA
    'flakeTon',
    'foot', // FT
    'gallon', // GA
    'gram', // GR
    'gramsPerLiter', // GL
    'inch', // IN
    'kilogram', // KG
    'kit', // KT
    'knots',
    'linearFoot', // LF
    'liter', // LT
    'meter', // MR
    'milliliter', // ML
    'monetaryValue',
    'ocularInsertSystem',
    'order',
    'ounce', // OZ
    'packPAK', // PH
    'package', // PK
    'pad', // PD
    'pail', // PA
    'pair', // PR
    'pairInches',
    'palletLift', // PF
    'palletUnitLoad', // PL
    'person',
    'piece', // PC
    'pint', // PT
    'pound', // LB, 01, PN
    'poundEquivalent', // PE
    'poundGross', // PG
    'quart', // QT
    'reel', // RE
    'roll', // RL
    'section', // SE
    'set', // ST
    'sheet', // SH
    'sixPack', // P6
    'squareFoot', // SF
    'syringe', // SZ
    'thousand', // TH
    'threePack', // P3
    'tote', // TE
    'tube', // TB
    'unit', // UN
    'vial', // VI
  ])
  .describe(
    JSON.stringify({ description: 'Unit of measure for quantity values' }),
  );

export const QuantitySchema = z.object({
  value: z
    .string()
    .describe(JSON.stringify({ description: 'Numeric quantity value' })),
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Unit of measure for the quantity' }),
  ),
});

export const NoteDetailsSchema = z.object({
  description: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Brief description or title of the note' }),
    ),
  text: z
    .array(z.string())
    .optional()
    .describe(
      JSON.stringify({
        description: 'Array of text lines for the note content',
      }),
    ),
});

export const ProductIdDetailsSchema = z.object({
  type: z
    .enum([
      'catalog', // CB, VC
      'manufacturerPart', // MG, MF
      'sku', // SK
      'style', // ST, IT, VA
    ])
    .describe(JSON.stringify({ description: 'Type of product identifier' })),
  value: z
    .string()
    .describe(JSON.stringify({ description: 'Product identifier value' })),
});

export const LineItemIdentifiersSchema = z.object({
  /** Some interpretation may be needed based on spec notes. SK for example
   *  could represent either the buyer or the vendor item number. The following
   *  should represent the most common usages.
   *
   *  Buyer's primary identifier - If multiple, use the ID required on
   *  return docs or defined as most important */
  buyerItemNumber: z // BP, IN, CB, SK, PI, IT, PN, ST
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Buyer-assigned item number' })),
  /** Vendor's primary identifier - If multiple, use the ID required on
   *  return docs or defined as most important */
  vendorItemNumber: z // VA, VC, VN, VP, MG, MF
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Vendor-assigned item number' })),
  gtin12: z // UP
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'GTIN-12 (UPC-A) barcode' })),
  gtin13: z // EN
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'GTIN-13 (EAN) barcode' })),
  gtin14: z // UK
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'GTIN-14 (ITF-14) case code barcode' }),
    ),
  caseCode: z // UI, UN, UA, UB
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Case code identifier' })),
  drugCode: z // N1, N2, N3, N4, ND
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'National Drug Code (NDC)' })),
  standardBookNumber: z // IB
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'ISBN or standard book number' })),
  buyerItemIds: z // CB, SK, ST, IT
    .array(ProductIdDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({ description: 'Additional buyer product identifiers' }),
    ),
  vendorItemIds: z // VC, MG, VA, MF
    .array(ProductIdDetailsSchema)
    .optional()
    .describe(
      JSON.stringify({ description: 'Additional vendor product identifiers' }),
    ),
});

export const ProductAttributeDetailsSchema = z.object({
  description: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'General product description' })), // PID05 when PID02 = 08 or when PID02 is not used and it's clearly the product description
  /** Use code when it's obvious it's a structured code. Use description when not */
  colorCode: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Color code identifier' })), // PO106/08.. = BO/CM/VE
  colorDescription: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Color description text' })), // PID05(PID02 = 73/75)
  sizeCode: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Size code identifier' })), // PO106/08.. = IZ, SM, SZ
  sizeDescription: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Size description text' })), // PID05(PID02 = 74/91)
  materialCode: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Material code identifier' })), // PO106/08.. = KJ
  materialDescription: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Material description text' })), // PID05(PID02=78/92/AH)
  processCode: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Process code identifier' })), // PO106/08.. = PR
  processDescription: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Process description text' })), // PID05(PID02=12/PP/PR)
  // Sometimes found in the PID_loop.MEA
  height: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Product height dimension' })),
  length: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Product length dimension' })),
  width: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Product width dimension' })),
  dimensionUOM: z
    .enum([
      'standardCubicFoot', // '5I'
      'boardFeet', // 'BF'
      'hundredBoardFeet', // 'BP'
      'cubicDecimeter', // 'C8'
      'cubicCentimeter', // 'CC'
      'cubicFeet', // 'CF'
      'cubicInches', // 'CI'
      'centimeter', // 'CM'
      'cubicMeter', // 'CR'
      'cubicYard', // 'CY'
      'decimeter', // 'DM'
      'foot', // 'FT'
      'hundredFeet', // 'HF'
      'hundredFeetLinear', // 'HL'
      'hundredSquareFeet', // 'HS'
      'hundredYards', // 'HY'
      'inch', // 'IN'
      'linearFoot', // 'LF'
      'linearMeter', // 'LM'
      'linearYard', // 'LY'
      'millimeter', // 'MM'
      'meter', // 'MR'
      'squareFoot', // 'SF'
      'squareInches', // 'SI'
      'squareMeter', // 'SM'
      'squareYard', // 'SY'
      'thousandSquareInches', // 'TI'
      'thousandFeetLinear', // 'TL'
      'thousandFeetBoard', // 'TM'
      'tenSquareFeet', // 'TR'
      'thousandSquareFeet', // 'TS'
      'yard', // 'YD'
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Unit of measure for product dimensions' }),
    ),
});

/** PER Loop */
export const ContactSchema = z.object({
  /** Party level (N1_loop) Contacts should be mapped as 'primary'. The Party type gives
   * the context for what the Contact represents.
   * Header level Contacts should be mapped by context to the appropriate party. If there
   * are no Party level contacts we use 'primary' as the type. The remaining contact types
   * are for multiple contacts in a single Party or when it's a critical distinction such as
   * 'hazmat'.
   */
  type: z
    .enum([
      'primary',
      'customerRelations',
      'orderInquiry',
      'department',
      'shipping',
      'receiving',
      'hazmat',
    ])
    .describe(JSON.stringify({ description: 'Type of contact' })),
  name: z // PER02
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Contact person name' })),
  phoneNumber: z // PER 03/05/07 'TE'
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Contact phone number' })),
  faxNumber: z // PER 03/05/07 'FX'
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Contact fax number' })),
  email: z // PER 03/05/07 'EM'
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Contact email address' })),
});

/** N1 loop */
export const PartySchema = z.object({
  name: z // N102
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Party name or company name' })),
  additionalName1: z // N201
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Additional name line 1' })),
  additionalName2: z // N202
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Additional name line 2' })),
  identificationCode: z // N104
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Party identification code value' }),
    ),
  /** N103: Codes 91 and 92 are specific to the direction of the transaction.
   *  Retail Example: For the 850 92 maps to sender and 91 maps to receiver.
   *    For the 856, 810 - sender maps to 91 and receiver maps to 92
   */
  identificationCodeType: z // N103
    .enum([
      'sendersId', // 58, 93 (91 or 92)
      'receiversId', // 59, 94 (91 or 92)
      'duns', // 1
      'pantCode', // 6
      'dunsPlus4', // 9
      'drugEnforcementAdmin', // 11
      'telephone', // 12
      'federalReserveRouting', // 13
      'standardAddressSAN', // 15
      'healthIndustryHIN', // 21
      'warehouse', // 54
      'schoolId', // DS
      'memberId', // MI
      'stateLicenseId', // SL
      'globalLocationId', // UL
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of identification code' })),
  addressLine1: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Street address line 1' })),
  addressLine2: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Street address line 2' })),
  addressLine3: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Street address line 3' })),
  addressLine4: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Street address line 4' })),
  city: z // N401
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'City name' })),
  stateOrProvinceCode: z // N402
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'State or province code' })),
  postalCode: z // N403
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Postal or ZIP code' })),
  countryCode: z // N404
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Country code (ISO)' })),
  zoneType: z // N406 / N405 = ZN
    .enum(['residential', 'commercial'])
    .optional()
    .describe(JSON.stringify({ description: 'Address zone type' })),
  contacts: z
    .array(ContactSchema)
    .optional()
    .describe(
      JSON.stringify({ description: 'Contact persons for this party' }),
    ),
});

/**
 * ITD
 *
 * - ITD01 Terms Type Code - the most frequent across all TPs are:
 *  - 01 Basic (36%)
 *  - unused (26%)
 *  - 05 Discount Not Applicable (25%)
 *  - 08 Basic Discount Offered (which sounds the same as 01 Basic - 11%)
 *
 * - ITD02 Basis date - Walmart usually uses qualifier '15' receipt of goods, and
 *   everyone else almost exclusively uses '3' Invoice Date
 **/
export const PaymentTermsSchema = z.object({
  type: z // ITD01
    .enum([
      'basic', // 01
      'basicDiscountOffered', // 08
      'discountNotApplicable', // 05
      'endOfMonth', // 02
      'endOfMonth10', // 12
      'extended', // 07
      'instant', // 10, 23
      'fixedDate', // 03
      'proximo', // 09
      'mutuallyDefined', // ZZ, 14
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of payment terms' })),
  basisDate: z
    .enum([
      'invoiceDate',
      'receiptOfGoods',
      'deliveryDate',
      'shipDate',
      'mutuallyDefined',
      'gageApprovalDate',
      'specifiedDate',
      'acceptanceDate',
      'invoiceTransmissionDate',
      'effectiveDate',
    ])
    .optional()
    .describe(
      JSON.stringify({
        description: 'Date basis for calculating payment terms',
      }),
    ),
  discountPercent: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Discount percentage if paid early' }),
    ),
  discountDaysDue: z
    .number()
    .int()
    .optional()
    .describe(
      JSON.stringify({ description: 'Number of days to qualify for discount' }),
    ),
  discountDueDate: z
    .string()
    .date()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Date by which payment must be made for discount',
      }),
    ),
  dayOfMonth: z
    .number()
    .int()
    .optional()
    .describe(JSON.stringify({ description: 'Day of month for payment' })),
  netDaysDue: z
    .number()
    .int()
    .optional()
    .describe(
      JSON.stringify({ description: 'Number of days until payment is due' }),
    ),
  netDueDate: z
    .string()
    .date()
    .optional()
    .describe(JSON.stringify({ description: 'Date when payment is due' })),
  discountAmount: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Fixed discount amount' })),
  description: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Description of payment terms' })),
  paymentMethodType: z
    .enum([
      'check',
      'letterOfCredit',
      'wireTransfer',
      'corporateTradePayment',
      'specialAccount',
      'directPayOthers',
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Method of payment' })),
});

export const CurrencyDetailsSchema = z.object({
  currencyCode: z
    .string()
    .describe(
      JSON.stringify({ description: 'ISO currency code (e.g., USD, EUR)' }),
    ),
  exchangeRate: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Exchange rate for currency conversion' }),
    ),
});

export const RoutingDetailsSchema = z.object({
  sequenceType: z // TD501
    .enum(['origin', '1stAfterOrigin', '4thAfterOrigin', 'haulage'])
    .optional()
    .describe(JSON.stringify({ description: 'Sequence in the routing chain' })),
  standardCarrierAlphaCode: z // TD503 when TD502 = 2 (SCAC)
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'SCAC code identifying the carrier' }),
    ),
  customCarrierCode: z // TD503 = 92, ZZ and it's clear the TD503 is identifying the carrier
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Custom carrier identifier' })),
  transportationMethod: z
    .enum([
      'air', // A
      'airExpress', // AE
      'airFreightForward', // AF
      'backhaul', // K
      'bestWay', // T
      'commonCarrier', // M, MP
      'consolidation', // C
      'customerPickup', // H, CE
      'expeditedTruck', // E
      'lessThanTrailerLoad', // LT, (LTL)
      'mail', // 7
      'ocean', // S
      'oceanContainerized', // O
      'parcelPost', // D
      'privateCarrier', // U, P
      'rail', // R
      'shipperAgent', // SC
      'supplierTruck', // SR
      'mutuallyDefined',
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Method of transportation' })),
  locationType: z // TD507
    .enum([
      'inStore', // IS
      'receiversLocation', // 94
      'allPoints', // AP
      'portOfArrival', // PA
      'portOfEmbarkation', // KE
      'origin', // OR
      'mutuallyDefined',
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of routing location' })),
  location: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Routing location identifier or name' }),
    ),
  description: z // TD505 routing description
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Description of routing details' }),
    ),
  serviceLevel: z
    .enum([
      'deliveryConfirmation', // DC
      'doorService', // DS
      'economy', // LT
      'eveningService', // PM
      'expedited', // CX, IE, IX
      'firstClass', // FC
      'ground', // CG
      'groundHundredWeight', // SI
      'international', // IS
      'metro', // ME
      'morning', // AM
      'nextDayAir', // ND
      'nextDayHundredWeight', // NH
      'nextDayEvening', // PR
      'nextDayMorning1030', // PA
      'nextDayMorning930', // PC
      'overnight', // ON
      'poBoxZipCode', // PO
      'priorityMail', // PB
      'priorityMailInsured', // PI
      'proofOfDelivery', // ET
      'sameDay', // SA
      'saturdayService', // SD
      'secondDay', // SE
      'secondDayHundredWeight', // SH
      'secondDayAir', // SC
      'standard', // ST, G2
      'standardGround', // SG
      'threeDay', // 3D
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Service level for shipping' })),
  orderStatus: z
    .enum([
      'shipCompleteOnDate', // CC
      'complete', // CL
      'partialShipment', // PR
      'shipPartialBackorderToShipOnDate', // BP
      'partialShipOnDate', // CP
      'shipped', // SH
      'backordered', // BK
      'mutuallyDefined', // ZZ
      'availableScheduledToShip', // AS
      'availableNoShipSchedule', // AN
      'multiPickup', // AA
      'availableToShipUnBilledQuantity', // AU
      'stopOff', // ST
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Order shipping status' })),
  transitDirectionType: z
    .enum([
      'buyerToSeller',
      'sellerToBuyer',
      'subcontractorToSeller',
      'sellerToDropShipLocation',
      'sellToForwarder',
      'sellerToSubcontractor',
      'mutuallyDefined',
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Direction of transit' })),
  /** These may be sent on the PO but for Outbound we can calculate based on shipDate and deliveryDate */
  transitTimeType: z
    .enum(['calendarDays', 'hours', 'workingDays'])
    .optional()
    .describe(JSON.stringify({ description: 'Unit for transit time' })),
  transitTime: z
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Expected transit time value' })),
});

/**
 * TD1
 *
 * NOTE: TD102 & TD105 can be used to indicate whether a shipment is palletized
 * or floor-loaded (i.e. cartons loaded directly on the truck without pallets), with
 * TD102 Lading Quantity containing the quantity of pallets/cartons.
 *
 * All this information however can be derived by looking at the posted payload to see
 * whether or not there's a 'pallets' level, and counting the number of instances at the
 * relevant level.
 *
 * TD101 Part 1 - 'PCS' can often be used for carton, pallet or even items. For now, we'll
 * leave PCS out until it's truly requested as a unique type.
 */
export const CarrierWeightDetailsSchema = z.object({
  packageForm: z // TD101 part 1
    .enum([
      'bag', // BAG
      'carton', // CTN
      'pallet', // PLT
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Form of packaging' })),
  packageMaterial: z // TD101 part 2
    .enum(['corrugated', 'plastic', 'plasticVacuumed', 'standard', 'wood'])
    .optional()
    .describe(JSON.stringify({ description: 'Material of packaging' })),
  weightUOM: z // TD108
    .enum(['pound', 'kilogram'])
    .optional()
    .describe(JSON.stringify({ description: 'Unit of measure for weight' })),
  grossWeight: z // TD107 with qualifier 'G' Gross Weight in TD106
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Gross weight including packaging' }),
    ),
  netWeight: z // TD107 with qualifier 'N' Actual Net Weight in TD106
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Net weight of contents only' })),
});

export const EquipmentDetailsSchema = z.object({
  equipmentType: z // TD301
    .enum([
      'reefer', // 'RT'
      'trailer', // 'TL'
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Type of transportation equipment' }),
    ),
  /**
   * TD302 & TD303 together represent an ID identifying the equipment used by the carrier.
   *
   * TD302 represents the 'Equipment Initial', described as the "Prefix or alphabetic part of an equipment unit's identifying number"
   * TD303 represents the 'Equipment Number', described as the "Sequencing or serial part of an equipment unit's identifying number (pure numeric form for equipment number is preferred)"
   *
   * TD302 'Equipment Initial' can only be used if TD303 'Equipment Number' is used. When TD303 is used, TD302 appears roughly 10% of the time.
   *
   * Here we're making the assumption that we can just combine these into a single 'equipmentId' field and split using JSONata if necessary.
   */
  equipmentId: z // TD302/303. This one might need splitting, but JSONata could probably handle it
    .string()
    .optional()
    .describe(
      JSON.stringify({
        description: 'Equipment identifier (e.g., trailer number)',
      }),
    ),
  sealNumber: z // TD309
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Seal number for security verification' }),
    ),
});

export const FOBDetailsSchema = z.object({
  methodOfPayment: z // FOB01
    .enum([
      'airCollect', // AC
      'airPrepaid', // AP
      'paidByBuyer', // BP
      'collect', // CC
      'mutuallyAgreed', // DF
      'portOfCall', // FO
      'halfPrepaid', // HP
      'mixed', // MX
      'serviceFreightNoCharge', // NC
      'advancePrepaid', // PA
      'customerPickupBackhaul', // PB
      'prepaidChargeCustomer', // PC
      'prepaidBySeller', // PP
      'paidBySeller', // PS
      'pickup', // PU
      'thirdPartyPay', // TP
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Freight payment method' })),
  locationType: z // FOB01
    .enum([
      'cityAndState', // 'AC'
      'country', // 'CA', 'CC'
      'destination', // 'DE'
      'origin', // 'OR'
      'stateProvince', // 'SP'
      'warehouse', // 'WH'
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of FOB location' })),
  locationDescription: z // FOB02
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Description of FOB location' })),
  titlePassageType: z // FOB06
    .enum([
      'cityAndState', // 'AC'
      'country', // 'CA', 'CC'
      'destination', // 'DE'
      'origin', // 'OR'
      'stateProvince', // 'SP'
      'warehouse', // 'WH'
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Type of title passage location' }),
    ),
  titlePassageDescription: z // FOB07
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Description of title passage location' }),
    ),
  transportationTermsSource: z // FOB04
    .enum(['incoTerms', 'tradeTerms', 'mutuallyDefined'])
    .optional()
    .describe(
      JSON.stringify({ description: 'Source of transportation terms' }),
    ),
  transportationTerms: z
    .enum([
      'costAndFreight', // CFR
      'costInsuranceAndFreight', // CIF
      'carriageAndInsurancePaidTo', // CIP
      'carriagePaidTo', // CPT
      'deliveredAtFrontier', // DAF
      'deliverDutyPaid', // DDP
      'deliverDutyUnpaid', // DDU
      'deliveredDutyUnpaid', // DUP
      'deliveredExQuay', // DEQ
      'deliveredExShip', // DES
      'domesticallySupplied', // DOM
      'exQuay', // EXQ
      'exShip', // EXS
      'exWorks', // EXW
      'freeAlongsideShip', // FAS
      'freeCarrier', // FCA
      'freightCarriageInsurancePaidTo', // FCI
      'freightCarriagePaidTo', // FCP
      'freeOnBoard', // FOB
      'freeOnRail', // FOR
      'freePnTruck', // FOT
      'nonPrivilegedForeign', // NPF
      'privilegedForeign', // PPF
      'mutuallyDefined', // ZZZ
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Incoterms or trade terms code' })),
  riskOfLoss: z
    .enum([
      'toDestinationBuyer', // BY
      'toFreightEqPointSeller', // FE
      'toPoolPointSeller', // PP
      'toDestinationSeller', // SE
      'mutuallyDefined', // ZZ
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Risk of loss transfer point' })),
  description: z // FOB09
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Additional FOB description' })),
});

export const UnitPriceBasisDetailsSchema = z
  .enum([
    'advise', // AP
    'beforeDiscount', // BD
    'discount', // DS
    'net', // NT
    'noCharge', // NC
    'perHundred', // HP
    'perThousand', // HT
    'perDozen', // WD
    'perEach', // LE,TE,PE, QE
    'perFoot', // PF
    'perGram', // PG
    'perKilogram', // PK
    'perTen', // PN
    'perOunce', // PO
    'perPound', // PP
    'perTenThousand', // TT
    'perUOM', // UM, ST, AB
    'promotion', // PR
    'standard', // ST,QT,CT,CA,FX,DI,CP,AB
    'suggestedRetail', // SR
    'wholesale', // WH,SW
    'wholesalePerEach', // WE
  ])
  .describe(
    JSON.stringify({
      description: 'Basis on which the unit price is calculated',
    }),
  );

export const PhysicalDetailsSchema = z.object({
  numberOfUnits: z // PO401, PO414, PAL04
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Number of units in the package' }),
    ),
  size: z // PO402
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Size value of the package' })),
  sizeUOM: z // PO403
    .enum([
      'bag', // 'BG'
      'box', // 'BX'
      'carton', // 'CT'
      'case', // 'CA'
      'cassette', // 'CS'
      'each', // 'EA'
      'fluidOunce', // 'FO'
      'gram', // 'GR'
      'kilogram', // 'KG'
      'liter', // 'LT'
      'milliliter', // 'ML'
      'ounce', // 'OZ'
      'packPAK', // 'PH'
      'package', // 'PK'
      'pair', // 'PR'
      'pound', // 'LB'
      'roll', // 'RL'
      'tote', // 'TE'
      'unit', // 'UN'
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Unit of measure for size' })),
  packageForm: z // PO404 part1
    .enum([
      'bag', // BAG
      'bottle', // BOT
      'box', // BOX
      'can', // CAN
      'carton', // CTN
      'container', // CNT
      'pallet', // PLT
      'shrinkWrap', // SRW
      'unit', // UNT
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Form of the package' })),
  packageMaterial: z // PO404 part 2
    .enum([
      'corrugated', // 25
      'plastic', // 79
      'plasticVacuumed', // 75
      'standard', // 90
      'wood', // 94
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Material of the package' })),
  weightUOM: z // PO405, PAL06, PAL12
    .enum(['pound', 'kilogram'])
    .optional()
    .describe(JSON.stringify({ description: 'Unit of measure for weight' })),
  grossWeight: z // PO406, PO047 = 'G', PAL11
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Gross weight including packaging' }),
    ),
  netWeight: z // PO406, PO047 in ['N','E'], PAL05
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Net weight of contents only' })),
  volumeUOM: z // PO409, PAL14
    .enum([
      'standardCubicFoot', // '5I'
      'centiliter', // 'C3'
      'cubicDecimeter', // 'C8'
      'cubicCentimeter', // 'CC'
      'cubicFeet', // 'CF'
      'cubicInches', // 'CI'
      'cubicMeter', // 'CR'
      'cubicYard', // 'CY'
      'deciliter', // 'DL'
      'fluidOunce', // 'FO'
      'gallon', // 'GA'
      'halfGallon', // 'GH'
      'kiloliter', // 'K6'
      'kilogramsPerCubicMeter', // 'KC'
      'liter', // 'LT'
      'milliliter', // 'ML'
      'netGallons', // 'NG'
      'pint', // 'PT'
      'halfPint', // 'PV'
      'quart', // 'QT'
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Unit of measure for volume' })),
  volume: z // PO408, PAL13
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Volume value' })),
  length: z // PO410, PAL07
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Length dimension' })),
  width: z // PO411, PAL08
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Width dimension' })),
  height: z // PO412, PAL09
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Height dimension' })),
  dimensionUOM: z
    .enum([
      'standardCubicFoot', // '5I'
      'boardFeet', // 'BF'
      'hundredBoardFeet', // 'BP'
      'cubicDecimeter', // 'C8'
      'cubicCentimeter', // 'CC'
      'cubicFeet', // 'CF'
      'cubicInches', // 'CI'
      'centimeter', // 'CM'
      'cubicMeter', // 'CR'
      'cubicYard', // 'CY'
      'decimeter', // 'DM'
      'foot', // 'FT'
      'hundredFeet', // 'HF'
      'hundredFeetLinear', // 'HL'
      'hundredSquareFeet', // 'HS'
      'hundredYards', // 'HY'
      'inch', // 'IN'
      'linearFoot', // 'LF'
      'linearMeter', // 'LM'
      'linearYard', // 'LY'
      'millimeter', // 'MM'
      'meter', // 'MR'
      'squareFoot', // 'SF'
      'squareInches', // 'SI'
      'squareMeter', // 'SM'
      'squareYard', // 'SY'
      'thousandSquareInches', // 'TI'
      'thousandFeetLinear', // 'TL'
      'thousandFeetBoard', // 'TM'
      'tenSquareFeet', // 'TR'
      'thousandSquareFeet', // 'TS'
      'yard', // 'YD'
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Unit of measure for dimensions' }),
    ),
  packageId: z // PO416
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Package identifier' })),
});

export const SublineItemDetailsSchema = z.object({
  /** For now, we're ignoring the SLN02 or 03. From data, only 'I' included seems to
   * represent actual items.  'A' is used but it acts like notes and should not be
   * mapped to the SLN. We can always add it later if needed.
   */
  sublineId: z // SLN01
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Subline item identifier' })),
  quantity: QuantitySchema.optional() // SLN04, 05
    .describe(JSON.stringify({ description: 'Quantity for the subline item' })),
  unitCostPrice: z // SLN06
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Unit cost price for the subline item' }),
    ),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional().describe(
    JSON.stringify({ description: 'Basis for the unit price' }),
  ),
  productIds: LineItemIdentifiersSchema.describe( // SLN10..28
    JSON.stringify({ description: 'Product identifiers for the subline item' }),
  ),
  productAttributes: ProductAttributeDetailsSchema.optional() // PID, MEA, Some PO1 codes
    .describe(
      JSON.stringify({
        description: 'Product attributes for the subline item',
      }),
    ),
});

/**
 *  The codes below cover the most common use cases for allowances or charges
 *
 * SAC12 Allowance or Charge Method of Handling Code - Data analysis shows
 *  this is either not used or 02 'off invoice' for virtually all transactions
 */
export const ServicePromotionAllowanceOrChargeSchema = z.object({
  type: z // SAC02
    .enum([
      'advertising', // A260
      'defectiveAllowance', // C000
      'discount', // C310
      'freight', // D240
      'handling', // D500
      'newStore', // E740, E750
      'other', // F050
      'promotionalAllowance', // F800
      'quantityDiscount', // F910
      'rebate', // F970
      'restocking', // G470
      'serviceAtPickupOrDelivery', // E380
      'shipping', // G821
      'shippingAndHandling', // G830
      'swell', // H560
      'unsaleableMerchandiseAllowance', // I410
      'volume', // I530
      'warehouse', // I570
    ])
    .describe(JSON.stringify({ description: 'Type of allowance or charge' })),
  amount: z // SAC05
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Fixed amount of allowance or charge' }),
    ),
  percent: z // SAC07
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Percentage of allowance or charge' }),
    ),
  percentBasis: z // SAC06
    .enum(['basePrice'])
    .optional()
    .describe(
      JSON.stringify({ description: 'Basis for calculating percentage' }),
    ),
  methodOfHandling: z
    .enum([
      'collect',
      'paidByVendor', // 05
      'paidByCustomer', // 06
      'prepaid', // PP
    ])
    .optional()
    .describe(JSON.stringify({ description: 'How the charge is handled' })),
  /** SAC15 - Do not use if it's just for generic notes and no amount or percent is
   * used. If the SAC01 is not A or C it's likely just notes.
   */
  description: z
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Description of the allowance or charge' }),
    ),
});

/**
 * Using for both TXI and TAX as they're not used together but have overlapping data usages.
 * TXI04, 05 and 08 are virtually never used, but are in the Walmart guideline
 */
export const TaxDetailsSchema = z.object({
  amount: z // TXI02
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Tax amount' })),
  percent: z // TXI03
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Tax percentage rate' })),
  taxIdNumber: z // TXI09 or TAX01
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Tax identification number' })),
  locationId: z // TAX03 - Do we need types based on TAX02??
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Tax location identifier' })),
  exemptionCode: z
    .enum(['exempt', 'notExempt', 'notTaxable'])
    .optional()
    .describe(JSON.stringify({ description: 'Tax exemption status' })),
  jurisdictionType: z // TXI04
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Type of tax jurisdiction' })),
  jurisdictionCode: z // TXI05
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Tax jurisdiction code' })),
  assignedId: z // TXI10
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Assigned tax identifier' })),
});

export const SpecialHandlingDetailsSchema = z.object({
  handlingType: z // TD401
    .enum([
      'bulkyArticle', // 'BKA'
      'dangerous', // 'DA'
      'deliveryService', // DEL
      'domestic', // DM
      'doNotFreeze', // 'DNF'
      'doNotUseWaterForFire', // 'NW'
      'environmentalControlLimits', // 'EL'
      'explosiveGas', // 'EX'
      'export', // XP
      'flammable', // 'FL'
      'flammablePoisonGas', // 'FP'
      'fragile', // 'FR'
      'fullContainerConsolidatorLoad', // CC
      'fullContainerFactoryLoad', // CF
      'hazardousMaterial', // 'HM'
      'humiditySensitive', // 'AH'
      'ice', // 'IC'
      'keepDry', // 'KMD'
      'marshalingNotRequired', // 'CO'
      'noPlacardsRequired', // 'NPR'
      'notifyConsigneeBeforeDelivery', // NC
      'partialShip', // OPT
      'perHourRatesApplied', // 'PHR'
      'perishable', // OPR
      'poisonousGas', // 'PG'
      'protectFromHeat', // PFH
      'radioactiveMaterial', // 'RM'
      'refrigerated', // MRF
      'shipperLoadCount', // 'IE'
      'signatureAndTimeRequired', // OTD
      'stowBelowDeck', // 'OSB'
      'temperatureControl', // OTC
      'trailerFactoryLoad', // TF
      'transitShip', // TS
      'unloadAsPlacarded', // 'UN'
      'waiveInspection', // WI
      'volatileOrganicCompound', // 'VOC'
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Type of special handling required' }),
    ),
  description: z // TD504
    .string()
    .optional()
    .describe(
      JSON.stringify({ description: 'Description of special handling' }),
    ),
  materialId: z // TD403 when TD402 = 'D'
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Hazardous material identifier' })),
  materialClass: z // TD403 when TD402 = 'X'
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Hazardous material class' })),
  // TD405: Y = true, N = false : U or W do not get mapped.
  conditionResponse: z
    .boolean()
    .optional()
    .describe(JSON.stringify({ description: 'Condition response indicator' })),
});

export const DestinationQuantityDetailsSchema = z.object({
  locationType: z // SDQ02
    .enum([
      'sendersId', // 58, 93 (91 or 92)
      'receiversId', // 59, 94 (91 or 92)
      'duns', // 1
      'dunsPlus4', // 9
      'standardAddressSAN', // 15
      'warehouse', // 54
      'globalLocationId', // UL
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of location identifier' })),
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional() // SDQ01
    .describe(
      JSON.stringify({ description: 'Unit of measure for quantities' }),
    ),
  quantityByLocation: z
    .array(
      z.object({
        destinationId: z
          .string()
          .describe(
            JSON.stringify({ description: 'Destination location identifier' }),
          ),
        quantity: z
          .string()
          .describe(
            JSON.stringify({ description: 'Quantity for this destination' }),
          ),
      }),
    )
    .describe(
      JSON.stringify({ description: 'Quantity breakdown by destination' }),
    ),
});

export const PricingInformationDetailsSchema = z.object({
  priceType: z
    .enum([
      'discountAllowed', // DSC
      'highValuePrice', // CTB05 = 'GB'
      'listCost', // LPR, SLP
      'retail', // RTL, RES
      'promotional', // PRP
      'purchase', // PUR
    ])
    .optional()
    .describe(JSON.stringify({ description: 'Type of price' })),
  unitPrice: z // CTP03, CTB05
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Unit price value' })),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional() // CTP09
    .describe(JSON.stringify({ description: 'Basis for the unit price' })),
  /** CTP11 (Multiple Price Quantity): The number of units that the CTP03 unitPrice applies to. */
  quantityPerUnitPrice: z // CTP11
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Quantity per unit price' })),
});

export const PackagingMarkingDetailsSchema = z.object({
  characteristicType: z // PKG02
    .enum([
      'containerShape', // CS
      'hazardousMaterial', // HM
      'packageSpecifications', // 36
      'packing', // PK
      'palletType', // 68
      'productMarking', // 34
      'shippingPackageLabeling', // 10
      'typeOfPackage', // 35
      'wrappingMaterial', // WM
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Type of packaging characteristic' }),
    ),
  agencyType: z // PKG03
    .enum(['uniformCodeCouncil']) // FC
    .optional()
    .describe(
      JSON.stringify({ description: 'Agency defining the packaging standard' }),
    ),
  descriptionType: z // PKG04
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Type of description' })),
  description: z // PKG05
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Packaging description' })),
  unitLoadOption: z
    .enum([
      'palletized', // 01
      'floorStack', // 02
      'mixed', // 03
      'slipSheet', // 04
      'module', // 05
      'clampable', // 06
      'bopSheet', // 07
      'airbagSlipsheetCombo', // 08
      'CargoQuilt', // 09
      'shrinkWrap', // 10
      'loadLock', // 11
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Unit load configuration option' }),
    ),
});

/** CSH - Could be used for CTB
 *  CTB05/06 should be mapped to monetaryAmounts or additionalPricing
 */
export const ConditionsAndRestrictionsDetailsSchema = z.object({
  conditionType: z // CSH01 CTB01
    .enum([
      'backorderAllowed', // CSH: Y, BK
      'substitutionsAllowed', // CSH: IS
      'doNotSubstitute', // CSH: NS
      'doNotBackorder', // CSH: N
      'shipComplete', // CSH: SC
      'shipPartialCancelBalance', // CSH: SP
      'shipASAP', // CSH: P2
      'standard', // Target BEG/BCH D
      'quickResponse', // Target BEG/BCH Q
      'speed', // Target BEG/BCH S
    ])
    .optional()
    .describe(
      JSON.stringify({ description: 'Type of order condition or restriction' }),
    ),
  action: z // CSH02
    .enum(['confirm', 'holdUntilReleased'])
    .optional()
    .describe(JSON.stringify({ description: 'Action to take on the order' })),
  services: z // CSH07
    .enum(['oneDayService', 'twoDayService'])
    .optional()
    .describe(JSON.stringify({ description: 'Service level requirement' })),
  maxOrderValue: z // CSH03 - Convert to N2 format
    .string()
    .optional()
    .describe(JSON.stringify({ description: 'Maximum order value limit' })),
});

/** YNQ - Yes/No Question */
export const QuestionResponseDetailsSchema = z.object({
  value: z.boolean(), // YNQ02
  // message: z.string().optional(),// YNQ05, YNQ06, YNQ07 = Future Use
});

export type QuantityUnitOfMeasureDetails = z.infer<
  typeof QuantityUnitOfMeasureDetailsSchema
>;
export type Quantity = z.infer<typeof QuantitySchema>;
export type NoteDetails = z.infer<typeof NoteDetailsSchema>;
export type ProductIdDetails = z.infer<typeof ProductIdDetailsSchema>;
export type LineItemIdentifiers = z.infer<typeof LineItemIdentifiersSchema>;
export type ProductAttributeDetails = z.infer<
  typeof ProductAttributeDetailsSchema
>;
export type Contact = z.infer<typeof ContactSchema>;
export type Party = z.infer<typeof PartySchema>;
export type PaymentTerms = z.infer<typeof PaymentTermsSchema>;
export type CurrencyDetails = z.infer<typeof CurrencyDetailsSchema>;
export type RoutingDetails = z.infer<typeof RoutingDetailsSchema>;
export type CarrierWeightDetails = z.infer<typeof CarrierWeightDetailsSchema>;
export type EquipmentDetails = z.infer<typeof EquipmentDetailsSchema>;
export type FOBDetails = z.infer<typeof FOBDetailsSchema>;
export type UnitPriceBasisDetails = z.infer<typeof UnitPriceBasisDetailsSchema>;
export type PhysicalDetails = z.infer<typeof PhysicalDetailsSchema>;
export type SublineItemDetails = z.infer<typeof SublineItemDetailsSchema>;
export type ServicePromotionAllowanceOrCharge = z.infer<
  typeof ServicePromotionAllowanceOrChargeSchema
>;
export type TaxDetails = z.infer<typeof TaxDetailsSchema>;
export type SpecialHandlingDetails = z.infer<
  typeof SpecialHandlingDetailsSchema
>;
export type DestinationQuantityDetails = z.infer<
  typeof DestinationQuantityDetailsSchema
>;
export type PricingInformationDetails = z.infer<
  typeof PricingInformationDetailsSchema
>;
export type PackagingMarkingDetails = z.infer<
  typeof PackagingMarkingDetailsSchema
>;
export type ConditionsAndRestrictionsDetails = z.infer<
  typeof ConditionsAndRestrictionsDetailsSchema
>;
