import { Pool } from '@neondatabase/serverless';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';
import path from 'path';
import fs from 'fs';

// Configure Neon to use WebSocket
neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const sampleFiles = [
  { fileName: 'legal_example.txt', category: 'legal', title: 'Legal Document Example' },
  { fileName: 'hiring_example.txt', category: 'hiring', title: 'Hiring Document Example' },
  { fileName: 'financial_example.txt', category: 'financial', title: 'Financial Document Example' },
  { fileName: 'contract_example.txt', category: 'contracts', title: 'Contract Document Example' },
  { fileName: 'policy_example.txt', category: 'policies', title: 'Policy Document Example' },
  { fileName: 'image_example.txt', category: 'images', title: 'Image Document Example' },
  { fileName: 'other_example.txt', category: 'other', title: 'Other Document Example' }
];

async function addSampleFiles() {
  try {
    const client = await pool.connect();
    console.log('Connected to database');

    for (const file of sampleFiles) {
      const filePath = path.join(process.cwd(), 'uploads', file.fileName);
      const stats = fs.statSync(filePath);
      
      const query = `
        INSERT INTO documents (
          title, description, category, file_name, file_path, file_size, file_type
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7
        )
      `;

      await client.query(query, [
        file.title,
        'This is an example document for the ' + file.category + ' category',
        file.category,
        file.fileName,
        filePath,
        stats.size,
        path.extname(file.fileName)
      ]);

      console.log(`Added sample file: ${file.fileName}`);
    }

    await client.release();
    console.log('All sample files added successfully');
  } catch (err) {
    console.error('Error adding sample files:', err);
  } finally {
    await pool.end();
  }
}

addSampleFiles();
