const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { isCollectionAllowed, listRecords, getRecord, saveRecord } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));

const collectionPrefixes = {
  ngos: 'ngo',
  collaborations: 'col',
  campaigns: 'cmp',
  requests: 'req',
  volunteers: 'vol',
  resources: 'res',
  emergencies: 'emg',
  coalitions: 'coal',
  tasks: 'tsk',
  distributions: 'dist',
  notifications: 'ntf',
  settings: 'set'
};

const requiredFields = {
  ngos: ['name'],
  collaborations: ['title'],
  campaigns: ['title', 'location'],
  requests: ['recipientOrg', 'message'],
  volunteers: ['name', 'contact', 'district'],
  resources: ['name', 'category', 'quantity', 'unit'],
  emergencies: ['name', 'type', 'district'],
  coalitions: ['name', 'objectives'],
  tasks: ['title'],
  distributions: ['date', 'location', 'ngo', 'item', 'quantity'],
  notifications: ['title', 'message'],
  settings: ['org']
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ImpactLink API', timestamp: new Date().toISOString() });
});

app.get('/api/:collection', (req, res) => {
  const { collection } = req.params;
  if (!isCollectionAllowed(collection)) return res.status(404).json({ error: 'Collection not found' });
  res.json(listRecords(collection));
});

app.patch('/api/ngos/:id/verify', (req, res) => {
  const ngo = getRecord('ngos', req.params.id);
  if (!ngo) return res.status(404).json({ error: 'NGO not found' });
  res.json(saveRecord('ngos', { ...ngo, verified: true, status: 'Verified' }, 'ngo'));
});

app.post('/api/:collection', (req, res) => {
  const { collection } = req.params;
  if (!isCollectionAllowed(collection)) return res.status(404).json({ error: 'Collection not found' });
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'A JSON object is required' });
  }

  const missingField = requiredFields[collection].find(field => {
    const value = req.body[field];
    return value === undefined || value === null || String(value).trim() === '';
  });
  if (missingField) return res.status(400).json({ error: `${missingField} is required` });

  const defaults = {
    ngos: { status: 'Pending', verified: false },
    collaborations: { status: 'Pending', progress: 0 },
    campaigns: { status: 'Active' },
    requests: { status: 'Pending' },
    volunteers: { status: 'Pending', availability: 'Available' },
    resources: { allocated: 0, status: 'In Stock' },
    emergencies: { status: 'Active', severity: 'High' },
    coalitions: { status: 'Active', stageIndex: 0 },
    tasks: { status: 'Pending', priority: 'Medium' },
    distributions: { proof: 'Pending' },
    notifications: { read: false },
    settings: {}
  };
  const record = saveRecord(collection, { ...defaults[collection], ...req.body }, collectionPrefixes[collection]);

  if (collection !== 'notifications' && collection !== 'settings') {
    const subject = record.title || record.name || collection;
    const collectionLabel = {
      ngos: 'organization',
      collaborations: 'collaboration',
      campaigns: 'campaign',
      requests: 'request',
      volunteers: 'volunteer',
      resources: 'resource',
      emergencies: 'emergency report',
      coalitions: 'coalition',
      tasks: 'task',
      distributions: 'distribution'
    }[collection];
    saveRecord('notifications', {
      type: collection,
      title: `${subject} submitted`,
      message: `New ${collectionLabel} submitted by ${record.leadOrg || record.senderOrg || record.org || 'your team'}.`,
      read: false
    }, 'ntf');
  }

  res.status(201).json(record);
});

app.patch('/api/:collection/:id', (req, res) => {
  const { collection, id } = req.params;
  if (!isCollectionAllowed(collection)) return res.status(404).json({ error: 'Collection not found' });
  const existing = getRecord(collection, id);
  if (!existing) return res.status(404).json({ error: 'Record not found' });
  res.json(saveRecord(collection, { ...existing, ...req.body, id }, collectionPrefixes[collection]));
});

app.listen(PORT, () => {
  console.log(`ImpactLink backend running on http://localhost:${PORT}`);
});
