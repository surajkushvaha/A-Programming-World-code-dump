import { Database, verbose } from 'sqlite3';

// Enable verbose mode for detailed logging
const sqlite3 = verbose();

export class SqlLite {
    private db!: Database;

    // Constructor to initialize the database connection
    constructor(dbname: string) {
        this.createDatabase(dbname);
    }

    // Method to create or open the SQLite database
    private createDatabase(dbname: string) {
        this.db = new sqlite3.Database(dbname, (err: any) => {
            if (err) {
                console.error('Error opening database:', err);
                throw err;
            } else {
                console.log('Database opened successfully');
            }
        });
    }

    // Method to create a table if it doesn't exist
    public createTable(tableName: string, columns: string) {
        const createTableQuery = `CREATE TABLE IF NOT EXISTS ${tableName} (${columns})`;

        this.db.run(createTableQuery, (err: any) => {
            if (err) {
                console.error('Error creating table:', err);
                throw err;
            } else {
                console.log(`Table ${tableName} created or already exists`);
            }
        });
    }

    // Method to insert data into a table
    public insertData(tableName: string, columns: string, values: string[]) {
        const placeholders = values.map(() => '?').join(', ');  // For example, (?, ?, ?)
        const insertQuery = `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`;

        this.db.run(insertQuery, values, function (err: any) {
            if (err) {
                console.error('Error inserting data:', err);
                throw err;
            } else {
                console.log(`Data inserted into ${tableName} with ID ${this.lastID}`);
            }
        });
    }

    // Method to select data from a table
    public getData(tableName: string, columns: string) {
        const selectQuery = `SELECT ${columns} FROM ${tableName}`;

        this.db.all(selectQuery, [], (err: any, rows: any) => {
            if (err) {
                console.error('Error retrieving data:', err);
                throw err;
            } else {
                console.log('Data retrieved:', rows);
            }
        });
    }

    // Method to update data in a table
    public updateData(tableName: string, updates: string, condition: string) {
        const updateQuery = `UPDATE ${tableName} SET ${updates} WHERE ${condition}`;

        this.db.run(updateQuery, (err: any) => {
            if (err) {
                console.error('Error updating data:', err);
                throw err;
            } else {
                console.log('Data updated successfully');
            }
        });
    }

    // Method to delete data from a table
    public deleteData(tableName: string, condition: string) {
        const deleteQuery = `DELETE FROM ${tableName} WHERE ${condition}`;

        this.db.run(deleteQuery, (err: any) => {
            if (err) {
                console.error('Error deleting data:', err);
                throw err;
            } else {
                console.log('Data deleted successfully');
            }
        });
    }

    // Close the database connection
    public close() {
        this.db.close((err: any) => {
            if (err) {
                console.error('Error closing database:', err);
            } else {
                console.log('Database connection closed');
            }
        });
    }
}
