const fs = require('fs').promises;
const path = require('path');
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodshare';

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB for import');

  const Donation = require('../models/donation');
  const Request = require('../models/request');

  const dataDir = path.join(__dirname, '..', 'data');
  const backupDir = path.join(dataDir, 'backup');
  await fs.mkdir(backupDir, { recursive: true });

  // Helper to import a file of records to a model
  async function importFile(fileName, Model, uniqueFields) {
    const filePath = path.join(dataDir, fileName);
    try {
      const content = await fs.readFile(filePath, 'utf8');
      const json = JSON.parse(content);
      const records = json[fileName.replace('.json', '')] || json;
      if (!Array.isArray(records)) {
        console.log(`No array found in ${fileName}, skipping.`);
        return { imported: 0, total: 0 };
      }

      let imported = 0;
      for (const rec of records) {
        // Build a query to check duplicates from uniqueFields
        const query = {};
        for (const f of uniqueFields) {
          if (rec[f] !== undefined) query[f] = rec[f];
        }
        const exists = await Model.findOne(query).lean().exec();
        if (exists) continue;

        const doc = new Model(rec);
        await doc.save();
        imported++;
      }

      // Move file to backup after successful import
      const dest = path.join(backupDir, fileName);
      await fs.rename(filePath, dest);
      console.log(`Imported ${imported}/${records.length} from ${fileName} and moved to backup.`);
      return { imported, total: records.length };
    } catch (err) {
      if (err.code === 'ENOENT') {
        console.log(`${fileName} not found, skipping.`);
        return { imported: 0, total: 0 };
      }
      throw err;
    }
  }

  const donateRes = await importFile('donations.json', Donation, ['name', 'email', 'phone', 'food', 'quantity', 'address']);
  const requestRes = await importFile('requests.json', Request, ['name', 'phone', 'address', 'need']);

  console.log('Import complete:', { donations: donateRes, requests: requestRes });
  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Import failed:', err);
  process.exit(1);
});
