const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const port = 8000;

app.use(bodyParser.json());

const dbPath = path.join(__dirname, 'members.json');

// Helper to read members from file
function readMembers() {
  if (!fs.existsSync(dbPath)) return [];
  const data = fs.readFileSync(dbPath, 'utf8');
  return data ? JSON.parse(data) : [];
}

// Helper to write members to file
function writeMembers(members) {
  fs.writeFileSync(dbPath, JSON.stringify(members, null, 2));
}

// POST: Create Member
app.post('/api/members', (req, res) => {
  const { member_id, name, age } = req.body;
  if (
    typeof member_id !== 'number' ||
    typeof name !== 'string' ||
    typeof age !== 'number' ||
    age < 0
  ) {
    return res.status(400).json({ message: 'invalid member data' });
  }
  const members = readMembers();
  if (members.find(m => m.member_id === member_id)) {
    return res.status(400).json({ message: `member with id: ${member_id} already exists` });
  }
  const newMember = { member_id, name, age, has_borrowed: false };
  members.push(newMember);
  writeMembers(members);
  res.status(200).json(newMember);
});

// GET: Get Member Info
app.get('/api/members/:member_id', (req, res) => {
  const member_id = Number(req.params.member_id);
  const members = readMembers();
  const member = members.find(m => m.member_id === member_id);
  if (!member) {
    return res.status(400).json({ message: `member with id: ${member_id} was not found` });
  }
  res.status(200).json(member);
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});