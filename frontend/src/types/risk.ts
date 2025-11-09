export interface Risk {
  id: string;
  description: string;
  impact: number;
  probability: number;
  manager: string;
  date: string;
  status: 'open' | 'mitigated' | 'closed';
  mitigation: string
}