export interface BudgetItem {
  ref: string;
  description: string;
  amount: number;
}

export interface ActualItem {
  ref: string;
  description: string;
  company: string;
  budget: number;
  amount: number;
}

export interface FinancialDocument {
  id: string;
  type: 'invoice' | 'quote' | 'contract';
  number: string;
  date: string;
  dueDate?: string;
  amount: number;
  currency: string;
  status: string;
  companyName: string;
  companyAddress?: string;
  description?: string;
  notes?: string;
}

export interface DocumentItem {
  id: string;
  documentId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface FinancialSummary {
  budgeted: {
    opex: number;
    capex: number;
    total: number;
  };
  actual: {
    opex: number;
    capex: number;
    total: number;
  };
  variance: {
    opex: number;
    capex: number;
    total: number;
  };
}