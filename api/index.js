require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const crypto = require('crypto');
const Room = require('./models/Room');
const Expense = require('./models/Expense');
const User = require('./models/User');
const { initialRooms, initialExpenses } = require('./seedData');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory fallback store when MONGODB_URI is not configured
let memoryRooms = [...initialRooms];
let memoryExpenses = [...initialExpenses];
let memoryUsers = [
  {
    _id: 'user-demo',
    name: 'Nguyễn Văn An',
    studentId: 'B24DCCN001',
    passwordHash: crypto.createHash('sha256').update('123456').digest('hex'),
  },
];
let isMongoConnected = false;

async function connectDB() {
  if (isMongoConnected) return true;
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    return false;
  }
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    }
    isMongoConnected = mongoose.connection.readyState === 1;
    if (isMongoConnected) {
      const roomCount = await Room.countDocuments();
      if (roomCount === 0) {
        await Room.insertMany(
          initialRooms.map(({ _id, reviews, ...rest }) => ({
            ...rest,
            reviews: (reviews || []).map(({ _id: revId, ...rev }) => rev),
          }))
        );
      }
      const expCount = await Expense.countDocuments();
      if (expCount === 0) {
        await Expense.insertMany(initialExpenses.map(({ _id, ...rest }) => rest));
      }
      const demoUser = await User.findOne({ studentId: 'B24DCCN001' });
      if (!demoUser) {
        await User.create({
          name: 'Nguyễn Văn An',
          studentId: 'B24DCCN001',
          passwordHash: hashPassword('123456'),
        });
      }
    }
    return isMongoConnected;
  } catch (err) {
    console.warn('MongoDB connection failed, using in-memory fallback:', err.message);
    return false;
  }
}

app.get('/api/health', async (req, res) => {
  const db = await connectDB();
  res.json({ status: 'ok', database: db ? 'mongodb' : 'in-memory-demo' });
});

// ==================== AUTH (ĐĂNG KÝ / ĐĂNG NHẬP SV PTIT) ====================

function hashPassword(pw) {
  return crypto.createHash('sha256').update(String(pw)).digest('hex');
}

app.post('/api/auth/register', async (req, res) => {
  const { name, studentId, password } = req.body;
  if (!name || !studentId || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên, mã SV và mật khẩu' });
  }
  const normalizedId = studentId.trim().toUpperCase();
  const passwordHash = hashPassword(password);
  const useDb = await connectDB();

  if (useDb) {
    const existing = await User.findOne({ studentId: normalizedId });
    if (existing) {
      return res.status(409).json({ error: 'Mã sinh viên này đã được đăng ký' });
    }
    const user = await User.create({ name: name.trim(), studentId: normalizedId, passwordHash });
    return res.status(201).json({
      user: { name: user.name, studentId: user.studentId },
      token: `ptit-${user._id}`,
    });
  }

  if (memoryUsers.some((u) => u.studentId === normalizedId)) {
    return res.status(409).json({ error: 'Mã sinh viên này đã được đăng ký' });
  }
  const newUser = {
    _id: `user-${Date.now()}`,
    name: name.trim(),
    studentId: normalizedId,
    passwordHash,
  };
  memoryUsers.push(newUser);
  res.status(201).json({
    user: { name: newUser.name, studentId: newUser.studentId },
    token: `ptit-${newUser._id}`,
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { studentId, password } = req.body;
  if (!studentId || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập mã sinh viên và mật khẩu' });
  }
  const normalizedId = studentId.trim().toUpperCase();
  const passwordHash = hashPassword(password);
  const useDb = await connectDB();

  if (useDb) {
    const user = await User.findOne({ studentId: normalizedId, passwordHash });
    if (!user) {
      return res.status(401).json({ error: 'Sai mã sinh viên hoặc mật khẩu' });
    }
    return res.json({
      user: { name: user.name, studentId: user.studentId },
      token: `ptit-${user._id}`,
    });
  }

  const user = memoryUsers.find((u) => u.studentId === normalizedId && u.passwordHash === passwordHash);
  if (!user) {
    return res.status(401).json({ error: 'Sai mã sinh viên hoặc mật khẩu' });
  }
  res.json({
    user: { name: user.name, studentId: user.studentId },
    token: `ptit-${user._id}`,
  });
});

// ==================== ROOMS & ROOMMATES ====================

app.get('/api/rooms', async (req, res) => {
  const { type, area, search, maxPrice } = req.query;
  const useDb = await connectDB();

  if (useDb) {
    const filter = {};
    if (type && type !== 'all') filter.type = type;
    if (area && area !== 'all') filter.area = area;
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    const rooms = await Room.find(filter).sort({ createdAt: -1 });
    return res.json(rooms);
  }

  let results = [...memoryRooms];
  if (type && type !== 'all') results = results.filter((r) => r.type === type);
  if (area && area !== 'all') results = results.filter((r) => r.area === area);
  if (maxPrice) results = results.filter((r) => r.price <= Number(maxPrice));
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }
  res.json(results);
});

app.post('/api/rooms', async (req, res) => {
  const useDb = await connectDB();
  if (useDb) {
    const room = await Room.create(req.body);
    return res.status(201).json(room);
  }
  const newRoom = {
    _id: `room-${Date.now()}`,
    ...req.body,
    verifiedByPTIT: true,
    reviews: [],
    createdAt: new Date().toISOString(),
  };
  memoryRooms.unshift(newRoom);
  res.status(201).json(newRoom);
});

app.post('/api/rooms/:id/reviews', async (req, res) => {
  const { id } = req.params;
  const { author, studentId, rating, comment } = req.body;
  const useDb = await connectDB();

  if (useDb) {
    const room = await Room.findById(id);
    if (!room) return res.status(404).json({ error: 'Không tìm thấy phòng' });
    room.reviews.unshift({ author, studentId, rating: Number(rating), comment });
    await room.save();
    return res.status(201).json(room);
  }

  const room = memoryRooms.find((r) => r._id === id);
  if (!room) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  room.reviews.unshift({
    _id: `rev-${Date.now()}`,
    author,
    studentId: studentId || 'B24DCCNxxx',
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString(),
  });
  res.status(201).json(room);
});

// ==================== EXPENSE LEDGER (SỔ THU CHI) ====================

app.get('/api/expenses', async (req, res) => {
  const roomCode = (req.query.roomCode || 'P302-AOSEN').trim().toUpperCase();
  const useDb = await connectDB();

  if (useDb) {
    const expenses = await Expense.find({ roomCode }).sort({ createdAt: -1 });
    return res.json(expenses);
  }

  const results = memoryExpenses.filter((e) => e.roomCode.toUpperCase() === roomCode);
  res.json(results);
});

app.post('/api/expenses', async (req, res) => {
  const payload = {
    ...req.body,
    roomCode: (req.body.roomCode || 'P302-AOSEN').trim().toUpperCase(),
    totalAmount: Number(req.body.totalAmount),
    settledBy: req.body.settledBy || [req.body.paidBy],
  };
  const useDb = await connectDB();

  if (useDb) {
    const expense = await Expense.create(payload);
    return res.status(201).json(expense);
  }

  const newExp = {
    _id: `exp-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  memoryExpenses.unshift(newExp);
  res.status(201).json(newExp);
});

app.patch('/api/expenses/:id/toggle-settle', async (req, res) => {
  const { id } = req.params;
  const { member } = req.body;
  const useDb = await connectDB();

  if (useDb) {
    const exp = await Expense.findById(id);
    if (!exp) return res.status(404).json({ error: 'Không tìm thấy khoản chi' });
    const exists = exp.settledBy.includes(member);
    exp.settledBy = exists
      ? exp.settledBy.filter((m) => m !== member)
      : [...exp.settledBy, member];
    await exp.save();
    return res.json(exp);
  }

  const exp = memoryExpenses.find((e) => e._id === id);
  if (!exp) return res.status(404).json({ error: 'Không tìm thấy khoản chi' });
  const exists = exp.settledBy.includes(member);
  exp.settledBy = exists
    ? exp.settledBy.filter((m) => m !== member)
    : [...exp.settledBy, member];
  res.json(exp);
});

app.delete('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  const useDb = await connectDB();

  if (useDb) {
    await Expense.findByIdAndDelete(id);
    return res.json({ deleted: true });
  }

  memoryExpenses = memoryExpenses.filter((e) => e._id !== id);
  res.json({ deleted: true });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => {
    console.log(`PTIT Stay API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
