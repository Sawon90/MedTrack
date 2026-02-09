import { open } from 'react-native-quick-sqlite';
import { Medication, DoseLog } from '../types';

const DB_NAME = 'MedTrack.db';
const db = open({ name: DB_NAME });

export const initDatabase = () => {
  db.execute('PRAGMA foreign_keys = ON;');
  db.execute(
    `CREATE TABLE IF NOT EXISTS medications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, 
      name TEXT NOT NULL, 
      frequency INTEGER NOT NULL, 
      status TEXT NOT NULL DEFAULT 'ACTIVE', 
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
      end_date DATETIME NULL);`,
  );

  db.execute(
    `CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT, 
      medication_id INTEGER NOT NULL, 
      taken_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
      FOREIGN KEY (medication_id) REFERENCES medications (id) ON DELETE CASCADE);`,
  );
};

export const addMedication = (name: string, frequency: number) => {
  return db.execute(`INSERT INTO medications (name, frequency, status) VALUES (?, ?, 'ACTIVE');`, [name, frequency]);
};

export const getActiveMedications = (): Medication[] => {
  const query = `SELECT * FROM medications 
         WHERE status = 'ACTIVE' 
           AND (end_date IS NULL OR date(end_date, 'localtime') >= date('now', 'localtime')) 
         ORDER BY created_at DESC;`;
  const result = db.execute(query);
  return result.rows?._array || [];
};

export const deleteMedication = (id: number) => {
  const query = `UPDATE medications 
    SET status = 'DELETED', 
        end_date = datetime(date('now', 'localtime'), '+1 day', '-1 second') 
    WHERE id = ?;`;
  return db.execute(query, [id]);
};

export const logDose = (medicationId: number) => {
  return db.execute('INSERT INTO logs (medication_id) VALUES (?);', [medicationId]);
};

export const getAllTodaysLogs = (): DoseLog[] => {
  const result = db.execute("SELECT * FROM logs WHERE date(taken_at, 'localtime') = date('now', 'localtime');");
  return result.rows?._array || [];
};

export const deleteLastDose = (medicationId: number) => {
  return db.execute(
    "DELETE FROM logs WHERE id = (SELECT id FROM logs WHERE medication_id = ? AND date(taken_at, 'localtime') = date('now', 'localtime') ORDER BY taken_at DESC LIMIT 1);",
    [medicationId],
  );
};

export const getHistory = (startDate: string, endDate: string) => {
  const medQuery = `SELECT * FROM medications 
         WHERE date(created_at, 'localtime') <= date(?, 'localtime') 
           AND (end_date IS NULL OR date(end_date, 'localtime') >= date(?, 'localtime'));`;
  const medsResult = db.execute(medQuery, [endDate, startDate]);
  const medications: Medication[] = medsResult.rows?._array || [];

  const logQuery = `SELECT medication_id, date(taken_at, 'localtime') as log_date, count(*) as taken_count FROM logs 
         WHERE date(taken_at, 'localtime') BETWEEN ? AND ? 
         GROUP BY medication_id, log_date;`;
  const logsResult = db.execute(logQuery, [startDate, endDate]);
  const logs: any[] = logsResult.rows?._array || [];

  return { medications, logs };
};
