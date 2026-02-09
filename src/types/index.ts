export interface Medication {
  id: number;
  name: string;
  frequency: number;
  status: 'ACTIVE' | 'DELETED';
  created_at: string;
  end_date?: string | null;
}

export interface DoseLog {
  id: number;
  medication_id: number;
  taken_at: string;
}

export interface MedicationWithLogs extends Medication {
  logs: DoseLog[];
}
