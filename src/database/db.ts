import { open } from 'react-native-quick-sqlite';
import { Medication, DoseLog } from '../types';

const DB_NAME = 'MedTrack.db';
const db = open({ name: DB_NAME });

export const initDatabase = () => {
  db.execute(
    'CREATE TABLE IF NOT EXISTS medications (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, frequency INTEGER NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);'
  );
  db.execute(
    'CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY AUTOINCREMENT, medication_id INTEGER NOT NULL, taken_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (medication_id) REFERENCES medications (id) ON DELETE CASCADE);'
  );
};

export const addMedication = (name: string, frequency: number) => {
  return db.execute('INSERT INTO medications (name, frequency) VALUES (?, ?);', [name, frequency]);
};

export const getMedications = (): Medication[] => {
  const result = db.execute('SELECT * FROM medications ORDER BY created_at DESC;');
  return result.rows?._array || [];
};

export const deleteMedication = (id: number) => {
  return db.execute('DELETE FROM medications WHERE id = ?;', [id]);
};

export const logDose = (medicationId: number) => {
  return db.execute('INSERT INTO logs (medication_id) VALUES (?);', [medicationId]);
};

export const getTodaysLogs = (medicationId: number): DoseLog[] => {
  const result = db.execute(
    "SELECT * FROM logs WHERE medication_id = ? AND date(taken_at, 'localtime') = date('now', 'localtime');",
    [medicationId]
  );
  return result.rows?._array || [];
};

export const getAllTodaysLogs = (): DoseLog[] => {
  const result = db.execute(
    "SELECT * FROM logs WHERE date(taken_at, 'localtime') = date('now', 'localtime');"
  );
  return result.rows?._array || [];
};
