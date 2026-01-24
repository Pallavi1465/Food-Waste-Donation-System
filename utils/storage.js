const fs = require('fs').promises;
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

async function ensureDataFile(fileName, initial = {}) {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    const filePath = path.join(dataDir, fileName);
    try {
      await fs.access(filePath);
    } catch (e) {
      await fs.writeFile(filePath, JSON.stringify(initial, null, 2), 'utf8');
    }
    return filePath;
  } catch (err) {
    throw err;
  }
}

async function readJSON(fileName, initial = {}) {
  const filePath = await ensureDataFile(fileName, initial);
  const content = await fs.readFile(filePath, 'utf8');
  return JSON.parse(content || JSON.stringify(initial));
}

async function writeJSON(fileName, data) {
  const filePath = await ensureDataFile(fileName, data);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
  return true;
}

module.exports = {
  readJSON,
  writeJSON,
};
