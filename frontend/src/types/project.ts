export interface Phase {
  id: string;
  name: string;
  baseline: number;
  completed: number;
  completion: number;
  subphases: Subphase[];
}

export interface Subphase {
  id: string;
  name: string;
  baseline: number;
  completed: number;
}