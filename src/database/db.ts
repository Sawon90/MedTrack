import { open } from 'react-native-quick-sqlite';
import { Medication, DoseLog } from '../types';

const DB_NAME = 'MedTrack.db';
const db = open({ name: DB_NAME });

export const initDatabase = () => {
  db.execute('PRAGMA foreign_keys = ON;');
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
  db.execute('DELETE FROM logs WHERE medication_id = ?;', [id]);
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

export const deleteLastDose = (medicationId: number) => {
  return db.execute(
    "DELETE FROM logs WHERE id = (SELECT id FROM logs WHERE medication_id = ? AND date(taken_at, 'localtime') = date('now', 'localtime') ORDER BY taken_at DESC LIMIT 1);",
    [medicationId]
  );
};

export const getHistory = (startDate: string, endDate: string) => {
  // 1. Get all medications active during this period
  const medsResult = db.execute(
    'SELECT * FROM medications WHERE date(created_at, "localtime") <= date(?, "localtime");',
    [endDate]
  );
  const medications: Medication[] = medsResult.rows?._array || [];

  // 2. Get all logs for the period
  const logsResult = db.execute(
    'SELECT medication_id, date(taken_at, "localtime") as log_date, count(*) as taken_count FROM logs WHERE date(taken_at, "localtime") BETWEEN ? AND ? GROUP BY medication_id, log_date;',
    [startDate, endDate]
  );
  const logs: any[] = logsResult.rows?._array || [];

  return { medications, logs };
};
