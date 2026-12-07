const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  author: { type: String, required: true },
  studentId: { type: String, default: 'B24DCCNxxx' },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const roomSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['phong_tro', 'o_ghep'], default: 'phong_tro' },
    area: { type: String, required: true }, // e.g., Ao Sen, Mộ Lao, Văn Quán, Chiến Thắng, Nguyễn Trãi
    address: { type: String, required: true },
    price: { type: Number, required: true }, // VND per month
    distanceToPTIT: { type: String, default: '500m' },
    utilities: { type: String, default: 'Điện 3.5k/số, Nước 25k/khối, Wifi 100k' },
    description: { type: String, default: '' },
    contactName: { type: String, required: true },
    contactZalo: { type: String, required: true },
    verifiedByPTIT: { type: Boolean, default: true },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.models.Room || mongoose.model('Room', roomSchema);
