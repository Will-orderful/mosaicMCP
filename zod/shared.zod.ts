/*!
 * Copyright © Orderful Inc.
 */

import { z } from 'zod';

export const QuantityUnitOfMeasureDetailsSchema = z.enum([
  'ball',
  'assortment',
  'ocularInsertSystem',
  'bundle',
  'bag',
  'bottle',
  'belt',
  'box',
  'cell',
  'case',
  'card',
  'container',
  'can',
  'cartridge',
  'cassette',
  'carton',
  'coil',
  'combo',
  'drum',
  'display',
  'dozen',
  'each',
  'knots',
  'order',
  'flakeTon',
  'foot',
  'gallon',
  'gram',
  'person',
  'kit',
  'pound',
  'linearFoot',
  'monetaryValue',
  'milliliter',
  'meter',
  'ounce',
  'threePack',
  'sixPack',
  'pail',
  'pairInches',
  'piece',
  'pad',
  'palletLift',
  'packPAK',
  'package',
  'palletUnitLoad',
  'pair',
  'pint',
  'quart',
  'reel',
  'roll',
  'section',
  'squareFoot',
  'sheet',
  'set',
  'syringe',
  'tube',
  'tote',
  'thousand',
  'unit',
  'vial',
]);

export const QuantitySchema = z.object({
  value: z.string(),
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional(),
});

export const NoteDetailsSchema = z.object({
  description: z.string().optional(),
  text: z.array(z.string()).optional(),
});

export const ProductIdDetailsSchema = z.object({
  type: z.enum([
    'catalog', // CB, VC
    'manufacturerPart', // MG, MF
    'sku', // SK
    'style', // ST, IT, VA
  ]),
  value: z.string(),
});

export const LineItemIdentifiersSchema = z.object({
  /** Some interpretation may be needed based on spec notes. SK for example
   *  could represent either the buyer or the vendor item number. The following
   *  should represent the most common usages.
   *
   *  Buyer's primary identifier  If multiple, use the ID required on
   *  return docs or defined as most important */
  buyerItemNumber: z.string().optional(), // BP, IN, CB, SK, PI, IT, PN, ST
  /** Vendor's primary identifier  If multiple, use the ID required on
   *  return docs or defined as most important */
  vendorItemNumber: z.string().optional(), // VA, VC, VN, VP, MG, MF
  gtin12: z.string().optional(), // UP
  gtin13: z.string().optional(), // EN
  gtin14: z.string().optional(), // UK
  caseCode: z.string().optional(), // UI, UN, UA, UB
  drugCode: z.string().optional(), // N1, N2, N3, N4, ND
  standardBookNumber: z.string().optional(), // IB
  buyerItemIds: z.array(ProductIdDetailsSchema).optional(), // CB, SK, ST, IT
  vendorItemIds: z.array(ProductIdDetailsSchema).optional(), // VC, MG, VA, MF
});

export const ProductAttributeDetailsSchema = z.object({
  description: z.string().optional(), // PID05 when PID02 = 08 or when PID02 is not used and it's clearly the product description
  /** Use code when it's obvious it's a structured code. Use description when not */
  colorCode: z.string().optional(), // PO106/08.. = BO/CM/VE
  colorDescription: z.string().optional(), // PID05(PID02 = 73/75)
  sizeCode: z.string().optional(), // PO106/08.. = IZ, SM, SZ
  sizeDescription: z.string().optional(), // PID05(PID02 = 74/91)
  materialCode: z.string().optional(), // PO106/08.. = KJ
  materialDescription: z.string().optional(), // PID05(PID02=78/92/AH)
  processCode: z.string().optional(), // PO106/08.. = PR
  processDescription: z.string().optional(), // PID05(PID02=12/PP/PR)
  // Sometimes found in the PID_loop.MEA
  height: z.string().optional(),
  width: z.string().optional(),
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
  type: z.enum([
    'primary',
    'customerRelations',
    'orderInquiry',
    'department',
    'shipping',
    'receiving',
    'hazmat',
  ]),
  name: z.string().optional(), // PER02
  phoneNumber: z.string().optional(), // PER 03/05/07 'TE'
  faxNumber: z.string().optional(), // PER 03/05/07 'FX'
  email: z.string().optional(), // PER 03/05/07 'EM'
});

/** N1 loop */
export const PartySchema = z.object({
  name: z.string().optional(), // N102
  additionalName1: z.string().optional(), // N201
  additionalName2: z.string().optional(), // N202
  identificationCode: z.string().optional(), // N104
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
    .optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  addressLine3: z.string().optional(),
  addressLine4: z.string().optional(),
  city: z.string().optional(), // N401
  stateOrProvinceCode: z.string().optional(), // N402
  postalCode: z.string().optional(), // N403
  countryCode: z.string().optional(), // N404
  zoneType: z.enum(['residential', 'commercial']).optional(), // N406 / N405 = ZN
  contacts: z.array(ContactSchema).optional(),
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
      'instant', // 10
      'mutuallyDefined', // ZZ, 14
    ])
    .optional(),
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
    .optional(),
  discountPercent: z.string().optional(),
  /** Number of days in the discount period */
  discountDaysDue: z.number().int().optional(),
  discountDueDate: z.string().date().optional(),
  dayOfMonth: z.number().int().optional(),
  /** Number of days until total invoice amount is due */
  netDaysDue: z.number().int().optional(),
  netDueDate: z.string().date().optional(),
  /** Total discount amount */
  discountAmount: z.string().optional(),
  description: z.string().optional(),
  paymentMethodType: z
    .enum([
      'check',
      'letterOfCredit',
      'wireTransfer',
      'corporateTradePayment',
      'specialAccount',
      'directPayOthers',
    ])
    .optional(),
});

export const CurrencyDetailsSchema = z.object({
  currencyCode: z.string(),
  exchangeRate: z.string().optional(),
});

export const RoutingDetailsSchema = z.object({
  sequenceType: z // TD501
    .enum(['origin', '1stAfterOrigin', '4thAfterOrigin', 'haulage'])
    .optional(),
  standardCarrierAlphaCode: z.string().optional(), // TD503 when TD502 = 2 (SCAC)
  customCarrierCode: z.string().optional(), // TD503 = 92, ZZ and it's clear the TD503 is identifying the carrier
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
    .optional(),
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
    .optional(),
  location: z.string().optional(),
  description: z.string().optional(), // TD505 routing description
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
    .optional(),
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
    .optional(),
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
    .optional(),
  /** These may be sent on the PO but for Outbound we can calculate based on shipDate and deliveryDate */
  transitTimeType: z.enum(['calendarDays', 'hours', 'workingDays']).optional(),
  transitTime: z.string().optional(),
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
    .optional(),
  packageMaterial: z // TD101 part 2
    .enum(['corrugated', 'plastic', 'plasticVacuumed', 'standard', 'wood'])
    .optional(),
  weightUOM: z.enum(['pound', 'kilogram']).optional(), // TD108
  grossWeight: z.string().optional(), // TD107 with qualifier 'G' Gross Weight in TD106
  netWeight: z.string().optional(), // TD107 with qualifier 'N' Actual Net Weight in TD106
});

export const EquipmentDetailsSchema = z.object({
  equipmentType: z // TD301
    .enum([
      'reefer', // 'RT'
      'trailer', // 'TL'
    ])
    .optional(),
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
  equipmentId: z.string().optional(), // TD302/303. This one might need splitting, but JSONata could probably handle it
  sealNumber: z.string().optional(), // TD309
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
    .optional(),
  locationType: z // FOB01
    .enum([
      'cityAndState', // 'AC'
      'country', // 'CA', 'CC'
      'destination', // 'DE'
      'origin', // 'OR'
      'stateProvince', // 'SP'
      'warehouse', // 'WH'
    ])
    .optional(),
  locationDescription: z.string().optional(), // FOB02
  titlePassageType: z // FOB06
    .enum([
      'cityAndState', // 'AC'
      'country', // 'CA', 'CC'
      'destination', // 'DE'
      'origin', // 'OR'
      'stateProvince', // 'SP'
      'warehouse', // 'WH'
    ])
    .optional(),
  titlePassageDescription: z.string().optional(), // FOB07
  transportationTermsSource: z // FOB04
    .enum(['incoTerms', 'tradeTerms', 'mutuallyDefined'])
    .optional(),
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
    .optional(),
  riskOfLoss: z
    .enum([
      'toDestinationBuyer', // BY
      'toFreightEqPointSeller', // FE
      'toPoolPointSeller', // PP
      'toDestinationSeller', // SE
      'mutuallyDefined', // ZZ
    ])
    .optional(),
  description: z.string().optional(), // FOB09
});

export const UnitPriceBasisDetailsSchema = z.enum([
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
]);

export const PhysicalDetailsSchema = z.object({
  numberOfUnits: z.string().optional(), // PO401, PO414, PAL04
  size: z.string().optional(), // PO402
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
    .optional(),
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
    .optional(),
  packageMaterial: z // PO404 part 2 - make enum
    .enum([
      'corrugated', // 25
      'plastic', // 79
      'plasticVacuumed', // 75
      'standard', // 90
      'wood', // 94
    ])
    .optional(),
  weightUOM: z.enum(['pound', 'kilogram']).optional(), // PO405, PAL06, PAL12
  grossWeight: z.string().optional(), // PO406, PO047 = 'G', PAL11
  netWeight: z.string().optional(), // PO406, PO047 in ['N','E'], PAL05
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
    .optional(),
  volume: z.string().optional(), // PO408, PAL13
  length: z.string().optional(), // PO410, PAL07
  width: z.string().optional(), // PO411, PAL08
  height: z.string().optional(), // PO412, PAL09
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
    .optional(),
  packageId: z.string().optional(), // PO416
});

export const SublineItemDetailsSchema = z.object({
  /** For now, we're ignoring the SLN02 or 03. From data, only 'I' included seems to
   * represent actual items.  'A' is used but it acts like notes and should not be
   * mapped to the SLN. We can always add it later if needed.
   */
  sublineId: z.string().optional(), // SLN01
  quantity: QuantitySchema.optional(), // SLN04, 05
  unitCostPrice: z.string().optional(), // SLN06
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  productIds: LineItemIdentifiersSchema, // SLN10..28
  productAttributes: ProductAttributeDetailsSchema.optional(), // PID, MEA, Some PO1 codes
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
    ]),
  amount: z.string().optional(), // SAC05
  percent: z.string().optional(), // SAC07
  percentBasis: z.enum(['basePrice']).optional(), // SAC06
  methodOfHandling: z
    .enum([
      'collect',
      'paidByVendor', // 05
      'paidByCustomer', // 06
      'prepaid', // PP
    ])
    .optional(),
  /** SAC15 - Do not use if it's just for generic notes and no amount or percent is
   * used. If the SAC01 is not A or C it's likely just notes.
   */
  description: z.string().optional(),
});

/**
 * Using for both TXI and TAX as they're not used together but have overlapping data usages.
 * TXI04, 05 and 08 are virtually never used, but are in the Walmart guideline
 */
export const TaxDetailsSchema = z.object({
  amount: z.string().optional(), // TXI02
  percent: z.string().optional(), // TXI03
  taxIdNumber: z.string().optional(), // TXI09 or TAX01
  locationId: z.string().optional(), // TAX03 - Do we need types based on TAX02??
  exemptionCode: z.enum(['exempt', 'notExempt', 'notTaxable']).optional(),
  jurisdictionType: z.string().optional(), // TXI04
  jurisdictionCode: z.string().optional(), // TXI05
  assignedId: z.string().optional(), // TXI10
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
    .optional(),
  description: z.string().optional(), // TD504
  materialId: z.string().optional(), // TD403 when TD402 = 'D'
  materialClass: z.string().optional(), // TD403 when TD402 = 'X'
  // TD405: Y = true, N = false : U or W do not get mapped.
  conditionResponse: z.boolean().optional(),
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
    .optional(),
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional(), // SDQ01
  quantityByLocation: z.array(
    z.object({
      destinationId: z.string(),
      quantity: z.string(),
    }),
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
    .optional(),
  unitPrice: z.string().optional(), // CTP03, CTB05
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(), // CTP09
  /** CTP11 (Multiple Price Quantity): The number of units that the CTP03 unitPrice applies to.  */
  quantityPerUnitPrice: z.string().optional(), // CTP11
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
    .optional(),
  agencyType: z // PKG03
    .enum(['uniformCodeCouncil']) // FC
    .optional(),
  descriptionType: z.string().optional(), // PKG04
  description: z.string().optional(), // PKG05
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
    .optional(),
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
    .optional(),
  action: z // CSH02
    .enum(['confirm', 'holdUntilReleased'])
    .optional(),
  services: z // CSH07
    .enum(['oneDayService', 'twoDayService'])
    .optional(),
  maxOrderValue: z.string().optional(), // CSH03 - Convert to N2 format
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
