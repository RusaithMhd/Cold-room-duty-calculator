import React from 'react';
import { pdf, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { Calculation } from '@/lib/db';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    color: '#334155',
    fontFamily: 'Helvetica',
    backgroundColor: '#FFFFFF',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 15,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'column',
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#145E36',
  },
  logoSubtitle: {
    fontSize: 8,
    color: '#64748B',
    marginTop: 2,
  },
  docTitleContainer: {
    textAlign: 'right',
  },
  docTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  docRef: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    padding: 6,
    marginBottom: 10,
    marginTop: 15,
    borderRadius: 4,
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  gridItem: {
    width: '33%',
    padding: 4,
  },
  label: {
    fontSize: 8,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 2,
  },
  table: {
    width: '100%',
    marginTop: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    padding: 8,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    padding: 8,
  },
  tableRowLast: {
    flexDirection: 'row',
    padding: 8,
    backgroundColor: '#F8FAFC',
  },
  colDesc: {
    width: '70%',
  },
  colVal: {
    width: '30%',
    textAlign: 'right',
  },
  totalLabel: {
    fontWeight: 'bold',
    color: '#1E293B',
  },
  totalVal: {
    fontWeight: 'bold',
    color: '#145E36',
    fontSize: 11,
  },
  suggestionBox: {
    borderWidth: 1,
    borderColor: '#D1FAE5',
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 6,
    marginTop: 10,
  },
  suggestionText: {
    fontSize: 9,
    color: '#065F46',
    lineHeight: 1.4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#94A3B8',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  }
});

interface CalculationPDFProps {
  calc: Calculation;
}

// React PDF Document Component
const CalculationPDFDocument: React.FC<CalculationPDFProps> = ({ calc }) => {
  let dims: any = {};
  try {
    if (calc.dimensions) {
      dims = JSON.parse(calc.dimensions);
    }
  } catch (e) {
    console.error('Failed to parse calculation dimensions for PDF', e);
  }

  const formatGBP = (num: number) => `GBP ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>ColdCo Group Ltd</Text>
            <Text style={styles.logoSubtitle}>Unit 10, Woodhouse Mill Ind. Est., Retford Rd, Sheffield, S13 9WH</Text>
            <Text style={{ fontSize: 7, color: '#065F46', marginTop: 2 }}>Tel: +44 114 470 1242 • Email: info@coldco.com • Web: coldco.com</Text>
          </View>
          <View style={styles.docTitleContainer}>
            <Text style={styles.docTitle}>Landed Cost Estimate</Text>
            <Text style={styles.docRef}>Ref: {calc.reference} (v{calc.version})</Text>
          </View>
        </View>

        {/* General Summary Grid */}
        <Text style={styles.sectionTitle}>Summary Details</Text>
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Product Type</Text>
            <Text style={styles.value}>{calc.productType}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Manufacturer Country</Text>
            <Text style={styles.value}>{calc.countryCode}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Incoterms</Text>
            <Text style={styles.value}>{calc.incoterm}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Transport Method</Text>
            <Text style={styles.value}>{calc.shippingMode}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Invoice Currency</Text>
            <Text style={styles.value}>{calc.currency} (Ex. Rate: {calc.exchangeRate.toFixed(4)})</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.label}>Estimate Date</Text>
            <Text style={styles.value}>{new Date(calc.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Room Config Grid */}
        {calc.dimensions && (
          <>
            <Text style={styles.sectionTitle}>Room Specifications</Text>
            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Room Dimensions</Text>
                <Text style={styles.value}>
                  {dims.length || 0}m × {dims.width || 0}m × {dims.height || 0}m
                </Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Panel Thickness</Text>
                <Text style={styles.value}>{dims.panelThickness || 100} mm</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Operating Temp</Text>
                <Text style={styles.value}>{dims.temperature || 2}°C</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Room Volume</Text>
                <Text style={styles.value}>{(calc.roomVolume || 0).toFixed(1)} m³</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Cooling Requirement</Text>
                <Text style={styles.value}>{(calc.coolingCapacity || 0).toFixed(2)} kW</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.label}>Estimated Panels</Text>
                <Text style={styles.value}>{(calc.panelQty || 0).toFixed(0)} units</Text>
              </View>
            </View>
          </>
        )}

        {/* Landed Cost Table */}
        <Text style={styles.sectionTitle}>Landed Cost Breakdown</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Expense Category</Text>
            <Text style={styles.colVal}>Amount (GBP)</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>Manufacturer Product Price</Text>
            <Text style={styles.colVal}>{formatGBP(calc.productValue * calc.exchangeRate)}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>Shipping & Sea/Air Freight</Text>
            <Text style={styles.colVal}>{formatGBP(calc.freightCost)}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>Transit Cargo Insurance</Text>
            <Text style={styles.colVal}>{formatGBP(calc.insuranceCost)}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>HMRC Import Duty</Text>
            <Text style={styles.colVal}>{formatGBP(calc.dutyCost)}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>Import VAT (Postponed Accounting)</Text>
            <Text style={styles.colVal}>{formatGBP(calc.vatCost)}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDesc}>UK Port Charges, Clearance & Handling</Text>
            <Text style={styles.colVal}>{formatGBP(calc.portCharges + calc.clearanceCost + calc.otherCharges)}</Text>
          </View>
          <View style={styles.tableRowLast}>
            <Text style={[styles.colDesc, styles.totalLabel]}>Estimated Total Landed Cost (GBP)</Text>
            <Text style={[styles.colVal, styles.totalVal]}>{formatGBP(calc.totalLandedCost)}</Text>
          </View>
        </View>

        {/* AI Recommendations */}
        {calc.savingsSuggestions && (
          <View style={styles.suggestionBox}>
            <Text style={{ fontWeight: 'bold', color: '#065F46', marginBottom: 4 }}>Logistics Optimization Suggestions:</Text>
            <Text style={styles.suggestionText}>{calc.savingsSuggestions}</Text>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Coldco Group Ltd • Unit 10, Woodhouse Mill Industrial Estate, Retford Road, Sheffield, S13 9WH • Confidential Report: {calc.reference}_v{calc.version}
        </Text>
      </Page>
    </Document>
  );
};

export const pdfService = {
  // Generates calculation PDF as binary Node buffer
  generateCalculationPdf: async (calc: Calculation): Promise<Buffer> => {
    try {
      const doc = React.createElement(CalculationPDFDocument, { calc });
      const stream = await (pdf(doc as any) as any).toStream();
      return new Promise<Buffer>((resolve, reject) => {
        const chunks: any[] = [];
        stream.on('data', (chunk: any) => chunks.push(chunk));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', (err: any) => reject(err));
      });
    } catch (err) {
      console.error('Error generating PDF buffer:', err);
      throw err;
    }
  }
};
