const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

module.exports = { pool };

async function testConnection(){
   pool.connect((err, client, release) => {
  if (err) {
    return console.error('Connection failed:', err.stack);
  }
  console.log(' Connected!');
  release(); // give client back to pool
});
}

//  Create table if not exists
async function createTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS login (
      id INT PRIMARY KEY NOT NULL,
      Password VARCHAR(100) NOT NULL
    )
  `);
  console.log("login table created (if not exists)");
}
