/**
 * Executive Quotation & Revision Generation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { RoomCalculationResult } from './room-calc.service';
import { HeatLoadResult } from './heat-load.service';
import { EquipmentRecommendation } from './equipment-calc.service';
import { MaterialItem } from './materials-calc.service';
import { CostAnalysisResult } from './cost-calc.service';

export interface CustomerDetails {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  siteLocation: string;
}

export interface QuotationDocument {
  quotationRef: string;
  revisionNumber: number;
  issueDate: string;
  validityDays: number;
  customer: CustomerDetails;
  roomSummary: RoomCalculationResult;
  heatLoadSummary: HeatLoadResult;
  equipment: EquipmentRecommendation;
  materials: MaterialItem[];
  financials: CostAnalysisResult;
  termsAndConditions: string[];
}

export function calculateQuotation(
  quotationRef: string,
  customer: CustomerDetails,
  room: RoomCalculationResult,
  heat: HeatLoadResult,
  equipment: EquipmentRecommendation,
  materials: MaterialItem[],
  financials: CostAnalysisResult,
  revisionNumber: number = 1
): QuotationDocument {
  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const termsAndConditions = [
    'Quotation validity is 30 days from the date of issue.',
    'Payment terms: 50% deposit upon order confirmation, 40% upon delivery, 10% upon successful commissioning.',
    'All equipment includes 12-month manufacturer parts & labor warranty.',
    'Installation site must be cleared, clean, and provided with required electrical power isolation points prior to engineer arrival.',
    'F-Gas regulations compliance certification will be provided upon handover.'
  ];

  return {
    quotationRef,
    revisionNumber,
    issueDate,
    validityDays: 30,
    customer,
    roomSummary: room,
    heatLoadSummary: heat,
    equipment,
    materials,
    financials,
    termsAndConditions
  };
}
