const fs = require('fs').promises;
const path = require('path');

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const backupDir = path.join(dataDir, 'backup');
  try {
    const stat = await fs.stat(backupDir);
    if (!stat.isDirectory()) {
      console.log('No backup directory found, nothing to archive.');
      return;
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log('No backup directory found, nothing to archive.');
      return;
    }
    throw err;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const archiveDir = path.join(dataDir, 'archives', timestamp);
  await fs.mkdir(archiveDir, { recursive: true });

  const files = await fs.readdir(backupDir);
  if (files.length === 0) {
    console.log('Backup directory is empty, nothing to archive.');
    return;
  }

  for (const f of files) {
    const src = path.join(backupDir, f);
    const dest = path.join(archiveDir, f);
    await fs.rename(src, dest);
    console.log(`Moved ${f} -> archives/${timestamp}/${f}`);
  }

  // Remove the now-empty backup directory
  await fs.rmdir(backupDir);
  console.log(`Archived backups to data/archives/${timestamp}`);
}

main().catch(err => {
  console.error('Archive failed:', err);
  process.exit(1);
});
