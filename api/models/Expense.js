const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true, index: true }, // e.g., P302-AOSEN
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ['dien', 'nuoc', 'internet', 'rac', 'khac'],
      default: 'dien',
    },
    totalAmount: { type: Number, required: true },
    paidBy: { type: String, required: true },
    participants: [{ type: String, required: true }],
    settledBy: [{ type: String }], // names of participants who already paid their share
    month: { type: String, default: 'Tháng hiện tại' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
