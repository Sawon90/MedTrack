export interface Medication {
  id: number;
  name: string;
  frequency: number;
  created_at: string;
}

export interface DoseLog {
  id: number;
  medication_id: number;
  taken_at: string;
}

export interface MedicationWithLogs extends Medication {
  logs: DoseLog[];
}
