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
  type: z.enum(['catalog', 'manufacturerPart', 'sku', 'style']),
  value: z.string(),
});

export const LineItemIdentifiersSchema = z.object({
  buyerItemNumber: z.string().optional(),
  vendorItemNumber: z.string().optional(),
  gtin12: z.string().optional(),
  gtin13: z.string().optional(),
  gtin14: z.string().optional(),
  caseCode: z.string().optional(),
  drugCode: z.string().optional(),
  standardBookNumber: z.string().optional(),
  buyerItemIds: z.array(ProductIdDetailsSchema).optional(),
  vendorItemIds: z.array(ProductIdDetailsSchema).optional(),
});

export const ProductAttributeDetailsSchema = z.object({
  description: z.string().optional(),
  colorCode: z.string().optional(),
  colorDescription: z.string().optional(),
  sizeCode: z.string().optional(),
  sizeDescription: z.string().optional(),
  materialCode: z.string().optional(),
  materialDescription: z.string().optional(),
  processCode: z.string().optional(),
  processDescription: z.string().optional(),
  height: z.string().optional(),
  width: z.string().optional(),
});

export const ContactSchema = z.object({
  type: z.enum([
    'primary',
    'customerRelations',
    'orderInquiry',
    'department',
    'shipping',
    'receiving',
    'hazmat',
  ]),
  name: z.string().optional(),
  phoneNumber: z.string().optional(),
  faxNumber: z.string().optional(),
  email: z.string().optional(),
});

export const PartySchema = z.object({
  name: z.string().optional(),
  additionalName1: z.string().optional(),
  additionalName2: z.string().optional(),
  identificationCode: z.string().optional(),
  identificationCodeType: z
    .enum([
      'sendersId',
      'receiversId',
      'duns',
      'pantCode',
      'dunsPlus4',
      'drugEnforcementAdmin',
      'telephone',
      'federalReserveRouting',
      'standardAddressSAN',
      'healthIndustryHIN',
      'warehouse',
      'schoolId',
      'memberId',
      'stateLicenseId',
      'globalLocationId',
    ])
    .optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  addressLine3: z.string().optional(),
  addressLine4: z.string().optional(),
  city: z.string().optional(),
  stateOrProvinceCode: z.string().optional(),
  postalCode: z.string().optional(),
  countryCode: z.string().optional(),
  zoneType: z.enum(['residential', 'commercial']).optional(),
  contacts: z.array(ContactSchema).optional(),
});

export const PaymentTermsSchema = z.object({
  type: z
    .enum([
      'basic',
      'basicDiscountOffered',
      'discountNotApplicable',
      'endOfMonth',
      'endOfMonth10',
      'instant',
      'mutuallyDefined',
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
  discountDaysDue: z.number().int().optional(),
  discountDueDate: z.string().date().optional(),
  dayOfMonth: z.number().int().optional(),
  netDaysDue: z.number().int().optional(),
  netDueDate: z.string().date().optional(),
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
  sequenceType: z
    .enum(['origin', '1stAfterOrigin', '4thAfterOrigin', 'haulage'])
    .optional(),
  standardCarrierAlphaCode: z.string().optional(),
  customCarrierCode: z.string().optional(),
  transportationMethod: z
    .enum([
      'air',
      'airExpress',
      'airFreightForward',
      'backhaul',
      'bestWay',
      'commonCarrier',
      'consolidation',
      'customerPickup',
      'expeditedTruck',
      'lessThanTrailerLoad',
      'mail',
      'ocean',
      'oceanContainerized',
      'parcelPost',
      'privateCarrier',
      'rail',
      'shipperAgent',
      'supplierTruck',
      'mutuallyDefined',
    ])
    .optional(),
  locationType: z
    .enum([
      'inStore',
      'receiversLocation',
      'allPoints',
      'portOfArrival',
      'portOfEmbarkation',
      'origin',
      'mutuallyDefined',
    ])
    .optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  serviceLevel: z
    .enum([
      'deliveryConfirmation',
      'doorService',
      'economy',
      'eveningService',
      'expedited',
      'firstClass',
      'ground',
      'groundHundredWeight',
      'international',
      'metro',
      'morning',
      'nextDayAir',
      'nextDayHundredWeight',
      'nextDayEvening',
      'nextDayMorning1030',
      'nextDayMorning930',
      'overnight',
      'poBoxZipCode',
      'priorityMail',
      'priorityMailInsured',
      'proofOfDelivery',
      'sameDay',
      'saturdayService',
      'secondDay',
      'secondDayHundredWeight',
      'secondDayAir',
      'standard',
      'standardGround',
      'threeDay',
    ])
    .optional(),
  orderStatus: z
    .enum([
      'shipCompleteOnDate',
      'complete',
      'partialShipment',
      'shipPartialBackorderToShipOnDate',
      'partialShipOnDate',
      'shipped',
      'backordered',
      'mutuallyDefined',
      'availableScheduledToShip',
      'availableNoShipSchedule',
      'multiPickup',
      'availableToShipUnBilledQuantity',
      'stopOff',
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
  transitTimeType: z.enum(['calendarDays', 'hours', 'workingDays']).optional(),
  transitTime: z.string().optional(),
});

export const CarrierWeightDetailsSchema = z.object({
  packageForm: z.enum(['bag', 'carton', 'pallet']).optional(),
  packageMaterial: z
    .enum(['corrugated', 'plastic', 'plasticVacuumed', 'standard', 'wood'])
    .optional(),
  weightUOM: z.enum(['pound', 'kilogram']).optional(),
  grossWeight: z.string().optional(),
  netWeight: z.string().optional(),
});

export const EquipmentDetailsSchema = z.object({
  equipmentType: z.enum(['reefer', 'trailer']).optional(),
  equipmentId: z.string().optional(),
  sealNumber: z.string().optional(),
});

export const FOBDetailsSchema = z.object({
  methodOfPayment: z
    .enum([
      'airCollect',
      'airPrepaid',
      'paidByBuyer',
      'collect',
      'mutuallyAgreed',
      'portOfCall',
      'halfPrepaid',
      'mixed',
      'serviceFreightNoCharge',
      'advancePrepaid',
      'customerPickupBackhaul',
      'prepaidChargeCustomer',
      'prepaidBySeller',
      'paidBySeller',
      'pickup',
      'thirdPartyPay',
    ])
    .optional(),
  locationType: z
    .enum([
      'cityAndState',
      'country',
      'destination',
      'origin',
      'stateProvince',
      'warehouse',
    ])
    .optional(),
  locationDescription: z.string().optional(),
  titlePassageType: z
    .enum([
      'cityAndState',
      'country',
      'destination',
      'origin',
      'stateProvince',
      'warehouse',
    ])
    .optional(),
  titlePassageDescription: z.string().optional(),
  transportationTermsSource: z
    .enum(['incoTerms', 'tradeTerms', 'mutuallyDefined'])
    .optional(),
  transportationTerms: z
    .enum([
      'costAndFreight',
      'costInsuranceAndFreight',
      'carriageAndInsurancePaidTo',
      'carriagePaidTo',
      'deliveredAtFrontier',
      'deliverDutyPaid',
      'deliverDutyUnpaid',
      'deliveredDutyUnpaid',
      'deliveredExQuay',
      'deliveredExShip',
      'domesticallySupplied',
      'exQuay',
      'exShip',
      'exWorks',
      'freeAlongsideShip',
      'freeCarrier',
      'freightCarriageInsurancePaidTo',
      'freightCarriagePaidTo',
      'freeOnBoard',
      'freeOnRail',
      'freePnTruck',
      'nonPrivilegedForeign',
      'privilegedForeign',
      'mutuallyDefined',
    ])
    .optional(),
  riskOfLoss: z
    .enum([
      'toDestinationBuyer',
      'toFreightEqPointSeller',
      'toPoolPointSeller',
      'toDestinationSeller',
      'mutuallyDefined',
    ])
    .optional(),
  description: z.string().optional(),
});

export const UnitPriceBasisDetailsSchema = z.enum([
  'advise',
  'beforeDiscount',
  'discount',
  'net',
  'noCharge',
  'perHundred',
  'perThousand',
  'perDozen',
  'perEach',
  'perFoot',
  'perGram',
  'perKilogram',
  'perTen',
  'perOunce',
  'perPound',
  'perTenThousand',
  'perUOM',
  'promotion',
  'standard',
  'suggestedRetail',
  'wholesale',
  'wholesalePerEach',
]);

export const PhysicalDetailsSchema = z.object({
  numberOfUnits: z.string().optional(),
  size: z.string().optional(),
  sizeUOM: z
    .enum([
      'bag',
      'box',
      'carton',
      'case',
      'cassette',
      'each',
      'fluidOunce',
      'gram',
      'kilogram',
      'liter',
      'milliliter',
      'ounce',
      'packPAK',
      'package',
      'pair',
      'pound',
      'roll',
      'tote',
      'unit',
    ])
    .optional(),
  packageForm: z
    .enum([
      'bag',
      'bottle',
      'box',
      'can',
      'carton',
      'container',
      'pallet',
      'shrinkWrap',
      'unit',
    ])
    .optional(),
  packageMaterial: z
    .enum(['corrugated', 'plastic', 'plasticVacuumed', 'standard', 'wood'])
    .optional(),
  weightUOM: z.enum(['pound', 'kilogram']).optional(),
  grossWeight: z.string().optional(),
  netWeight: z.string().optional(),
  volumeUOM: z
    .enum([
      'standardCubicFoot',
      'centiliter',
      'cubicDecimeter',
      'cubicCentimeter',
      'cubicFeet',
      'cubicInches',
      'cubicMeter',
      'cubicYard',
      'deciliter',
      'fluidOunce',
      'gallon',
      'halfGallon',
      'kiloliter',
      'kilogramsPerCubicMeter',
      'liter',
      'milliliter',
      'netGallons',
      'pint',
      'halfPint',
      'quart',
    ])
    .optional(),
  volume: z.string().optional(),
  length: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
  dimensionUOM: z
    .enum([
      'standardCubicFoot',
      'boardFeet',
      'hundredBoardFeet',
      'cubicDecimeter',
      'cubicCentimeter',
      'cubicFeet',
      'cubicInches',
      'centimeter',
      'cubicMeter',
      'cubicYard',
      'decimeter',
      'foot',
      'hundredFeet',
      'hundredFeetLinear',
      'hundredSquareFeet',
      'hundredYards',
      'inch',
      'linearFoot',
      'linearMeter',
      'linearYard',
      'millimeter',
      'meter',
      'squareFoot',
      'squareInches',
      'squareMeter',
      'squareYard',
      'thousandSquareInches',
      'thousandFeetLinear',
      'thousandFeetBoard',
      'tenSquareFeet',
      'thousandSquareFeet',
      'yard',
    ])
    .optional(),
  packageId: z.string().optional(),
});

export const SublineItemDetailsSchema = z.object({
  sublineId: z.string().optional(),
  quantity: QuantitySchema.optional(),
  unitCostPrice: z.string().optional(),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  productIds: LineItemIdentifiersSchema,
  productAttributes: ProductAttributeDetailsSchema.optional(),
});

export const ServicePromotionAllowanceOrChargeSchema = z.object({
  type: z.enum([
    'advertising',
    'defectiveAllowance',
    'discount',
    'freight',
    'handling',
    'newStore',
    'other',
    'promotionalAllowance',
    'quantityDiscount',
    'rebate',
    'restocking',
    'serviceAtPickupOrDelivery',
    'shipping',
    'shippingAndHandling',
    'swell',
    'unsaleableMerchandiseAllowance',
    'volume',
    'warehouse',
  ]),
  amount: z.string().optional(),
  percent: z.string().optional(),
  percentBasis: z.enum(['basePrice']).optional(),
  methodOfHandling: z
    .enum(['collect', 'paidByVendor', 'paidByCustomer', 'prepaid'])
    .optional(),
  description: z.string().optional(),
});

export const TaxDetailsSchema = z.object({
  amount: z.string().optional(),
  percent: z.string().optional(),
  taxIdNumber: z.string().optional(),
  locationId: z.string().optional(),
  exemptionCode: z.enum(['exempt', 'notExempt', 'notTaxable']).optional(),
  jurisdictionType: z.string().optional(),
  jurisdictionCode: z.string().optional(),
  assignedId: z.string().optional(),
});

export const SpecialHandlingDetailsSchema = z.object({
  handlingType: z
    .enum([
      'bulkyArticle',
      'dangerous',
      'deliveryService',
      'domestic',
      'doNotFreeze',
      'doNotUseWaterForFire',
      'environmentalControlLimits',
      'explosiveGas',
      'export',
      'flammable',
      'flammablePoisonGas',
      'fragile',
      'fullContainerConsolidatorLoad',
      'fullContainerFactoryLoad',
      'hazardousMaterial',
      'humiditySensitive',
      'ice',
      'keepDry',
      'marshalingNotRequired',
      'noPlacardsRequired',
      'notifyConsigneeBeforeDelivery',
      'partialShip',
      'perHourRatesApplied',
      'perishable',
      'poisonousGas',
      'protectFromHeat',
      'radioactiveMaterial',
      'refrigerated',
      'shipperLoadCount',
      'signatureAndTimeRequired',
      'stowBelowDeck',
      'temperatureControl',
      'trailerFactoryLoad',
      'transitShip',
      'unloadAsPlacarded',
      'waiveInspection',
      'volatileOrganicCompound',
    ])
    .optional(),
  description: z.string().optional(),
  materialId: z.string().optional(),
  materialClass: z.string().optional(),
  conditionResponse: z.boolean().optional(),
});

export const DestinationQuantityDetailsSchema = z.object({
  locationType: z
    .enum([
      'sendersId',
      'receiversId',
      'duns',
      'dunsPlus4',
      'standardAddressSAN',
      'warehouse',
      'globalLocationId',
    ])
    .optional(),
  unitOfMeasure: QuantityUnitOfMeasureDetailsSchema.optional(),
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
      'discountAllowed',
      'highValuePrice',
      'listCost',
      'retail',
      'promotional',
      'purchase',
    ])
    .optional(),
  unitPrice: z.string().optional(),
  unitPriceBasis: UnitPriceBasisDetailsSchema.optional(),
  quantityPerUnitPrice: z.string().optional(),
});

export const PackagingMarkingDetailsSchema = z.object({
  characteristicType: z
    .enum([
      'containerShape',
      'hazardousMaterial',
      'packageSpecifications',
      'packing',
      'palletType',
      'productMarking',
      'shippingPackageLabeling',
      'typeOfPackage',
      'wrappingMaterial',
    ])
    .optional(),
  agencyType: z.enum(['uniformCodeCouncil']).optional(),
  descriptionType: z.string().optional(),
  description: z.string().optional(),
  unitLoadOption: z
    .enum([
      'palletized',
      'floorStack',
      'mixed',
      'slipSheet',
      'module',
      'clampable',
      'bopSheet',
      'airbagSlipsheetCombo',
      'CargoQuilt',
      'shrinkWrap',
      'loadLock',
    ])
    .optional(),
});

export const ConditionsAndRestrictionsDetailsSchema = z.object({
  conditionType: z
    .enum([
      'backorderAllowed',
      'substitutionsAllowed',
      'doNotSubstitute',
      'doNotBackorder',
      'shipComplete',
      'shipPartialCancelBalance',
      'shipASAP',
      'standard',
      'quickResponse',
      'speed',
    ])
    .optional(),
  action: z.enum(['confirm', 'holdUntilReleased']).optional(),
  services: z.enum(['oneDayService', 'twoDayService']).optional(),
  maxOrderValue: z.string().optional(),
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
