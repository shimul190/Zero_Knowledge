const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const databasePath = process.env.IMPACTLINK_DATABASE_PATH || path.join(__dirname, 'data', 'impactlink.sqlite');
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS records (
    collection TEXT NOT NULL,
    id TEXT NOT NULL,
    payload TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (collection, id)
  );
  CREATE INDEX IF NOT EXISTS records_collection_created
    ON records (collection, created_at DESC);
`);

const seeds = {
  ngos: [
    { id: 'ngo-1', name: 'HopeBridge Foundation', district: 'Dhaka', status: 'Verified', verified: true },
    { id: 'ngo-2', name: 'Sylhet Aid Collective', district: 'Sylhet', status: 'Verified', verified: true },
    { id: 'ngo-3', name: 'CoastalCare Initiative', district: "Cox's Bazar", status: 'Verified', verified: true },
    { id: 'ngo-4', name: 'Sundarban Relief Trust', district: 'Khulna', status: 'Pending', verified: false }
  ],
  collaborations: [
    { id: 'col-1', title: 'Sylhet Safe Drinking Water Grid', leadOrg: 'HopeBridge Foundation', partners: ['Sylhet Aid Collective', 'Grameen Health Alliance'], status: 'Active', progress: 72 },
    { id: 'col-2', title: 'Winter Warmth Drive 2026', leadOrg: 'Grameen Health Alliance', partners: ['HopeBridge Foundation'], status: 'Pending', progress: 15 }
  ],
  campaigns: [
    { id: 'cmp-1', title: 'Sylhet Monsoon Clean Water Initiative', category: 'Clean Water', location: 'Sylhet', status: 'Active' },
    { id: 'cmp-2', title: 'Winter Blanket Distribution 2026', category: 'Shelter', location: 'Rajshahi', status: 'Active' }
  ],
  requests: [],
  volunteers: [
    { id: 'vol-1', name: 'Nadia Rahman', skills: 'Medical Aid, Triage', experience: '4 years', district: 'Dhaka', availability: 'Available', contact: 'nadia.r@mail.com', status: 'Approved' },
    { id: 'vol-2', name: 'Tanvir Ahmed', skills: 'Logistics, Driving, Rescue', experience: '3 years', district: 'Sylhet', availability: 'On Mission', contact: 'tanvir.a@mail.com', status: 'Approved' },
    { id: 'vol-3', name: 'Farhana Karim', skills: 'Coordination, Translation', experience: '5 years', district: "Cox's Bazar", availability: 'Available', contact: 'farhana.k@mail.com', status: 'Approved' },
    { id: 'vol-4', name: 'Mehedi Hasan', skills: 'IT Support, Mapping, Drones', experience: '2 years', district: 'Dhaka', availability: 'Available', contact: 'mehedi.h@mail.com', status: 'Pending' }
  ],
  resources: [
    { id: 'res-1', name: 'Emergency Family Ration Packs', category: 'Food', quantity: 2450, allocated: 1200, unit: 'packs', org: 'Sylhet Aid Collective', status: 'In Stock' },
    { id: 'res-2', name: 'Purified Drinking Water (5L)', category: 'Drinking Water', quantity: 4800, allocated: 3100, unit: 'bottles', org: 'HopeBridge Foundation', status: 'In Stock' },
    { id: 'res-3', name: 'ORS & Essential Antibiotic Kits', category: 'Medicine', quantity: 320, allocated: 280, unit: 'kits', org: 'Grameen Health Alliance', status: 'Low Stock' },
    { id: 'res-4', name: 'Waterproof Tarpaulin Sheets', category: 'Shelter Materials', quantity: 140, allocated: 120, unit: 'rolls', org: 'CoastalCare Initiative', status: 'Critical' }
  ],
  emergencies: [
    { id: 'emg-1', name: 'Sylhet Monsoon Flash Flood Response', type: 'Flood', district: 'Sylhet', severity: 'Critical', status: 'Active', description: 'Rapidly rising river levels require immediate response.' }
  ],
  coalitions: [
    { id: 'coal-1', name: 'North-East Flood Joint Task Force', incidentId: 'emg-1', incidentName: 'Sylhet Monsoon Flash Flood Response', leadOrg: 'HopeBridge Foundation', stageIndex: 4, objectives: 'Coordinate rescue and safe water coverage across affected unions.', members: [] }
  ],
  tasks: [
    { id: 'tsk-1', title: 'Deploy 4 rescue boats to Companiganj', status: 'In Progress', priority: 'Critical', ngo: 'Sylhet Aid Collective', volunteer: 'Tanvir Ahmed', deadline: '2026-12-31' },
    { id: 'tsk-2', title: 'Verify water quality at Shelter #12', status: 'Pending', priority: 'High', ngo: 'Grameen Health Alliance', volunteer: 'Nadia Rahman', deadline: '2026-12-31' },
    { id: 'tsk-3', title: 'Deliver 800 dry food packs to Gowainghat', status: 'Accepted', priority: 'High', ngo: 'HopeBridge Foundation', volunteer: 'Farhana Karim', deadline: '2027-01-02' }
  ],
  distributions: [
    { id: 'dist-1', date: '2026-12-29', location: 'Companiganj, Sylhet', ngo: 'Sylhet Aid Collective', item: 'Dry Food Packs', quantity: 650, beneficiaries: 2600, proof: 'Verified' },
    { id: 'dist-2', date: '2026-12-28', location: 'Gowainghat, Sylhet', ngo: 'HopeBridge Foundation', item: 'Drinking Water (5L)', quantity: 1400, beneficiaries: 4200, proof: 'Verified' },
    { id: 'dist-3', date: '2026-12-27', location: "Teknaf, Cox's Bazar", ngo: 'CoastalCare Initiative', item: 'Medical Kits', quantity: 240, beneficiaries: 1850, proof: 'Pending' }
  ],
  notifications: [
    { id: 'n-1', type: 'emergency', title: 'Critical Alert: Sylhet Flood Response', message: 'Water levels rose in Companiganj. Additional water packs were requested.', read: false },
    { id: 'n-2', type: 'collaboration', title: 'New Collaboration Invitation', message: 'Grameen Health Alliance invited HopeBridge Foundation to join Winter Warmth Drive 2026.', read: false }
  ],
  settings: []
};

const allowedCollections = new Set(Object.keys(seeds));
const insertRecord = database.prepare(`
  INSERT OR IGNORE INTO records (collection, id, payload, created_at)
  VALUES (?, ?, ?, ?)
`);

for (const [collection, records] of Object.entries(seeds)) {
  for (const record of records) {
    const seededRecord = { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...record };
    insertRecord.run(collection, seededRecord.id, JSON.stringify(seededRecord), seededRecord.createdAt);
  }
}

function isCollectionAllowed(collection) {
  return allowedCollections.has(collection);
}

function listRecords(collection) {
  return database.prepare(
    'SELECT payload FROM records WHERE collection = ? ORDER BY created_at DESC, rowid DESC'
  ).all(collection).map(row => JSON.parse(row.payload));
}

function getRecord(collection, id) {
  const row = database.prepare(
    'SELECT payload FROM records WHERE collection = ? AND id = ?'
  ).get(collection, id);
  return row ? JSON.parse(row.payload) : null;
}

function saveRecord(collection, values, prefix) {
  const existing = values.id ? getRecord(collection, values.id) : null;
  const now = new Date().toISOString();
  const record = {
    ...existing,
    ...values,
    id: existing?.id || `${prefix}-${randomUUID()}`,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
  database.prepare(`
    INSERT INTO records (collection, id, payload, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(collection, id) DO UPDATE SET payload = excluded.payload
  `).run(collection, record.id, JSON.stringify(record), record.createdAt);
  return record;
}

module.exports = { isCollectionAllowed, listRecords, getRecord, saveRecord };