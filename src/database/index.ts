import { pool } from "./db";
import { bookingTableQuery, eventTableQuery, userTableQuery } from "./db-table";

export const initDB = async (): Promise<void> => {
  await pool.query(userTableQuery);

  await pool.query(eventTableQuery);

  await pool.query(bookingTableQuery);
};

