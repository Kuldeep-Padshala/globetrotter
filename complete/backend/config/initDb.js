const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { seedDatabase } = require('./seedDb');

const initDb = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      ssl: { rejectUnauthorized: false }
    });

    console.log('Connected to Aiven MySQL...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
    await connection.query(`USE \`${process.env.DB_NAME}\`;`);

    const schemaPath = path.join(__dirname, '../../database_schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Remove comments and split by semi-colon
    const statements = schema
      .replace(/--.*$/gm, '')
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      await connection.query(statement);
    }
    
    console.log('Database tables verified/created successfully.');
    
    // Call seeder
    await seedDatabase(connection);
    
    await connection.end();
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
};

module.exports = initDb;
