import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  symbol: { type: String, required: true },
  type: { type: String, enum: ['BUY', 'SELL'], required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  totalAmount: { type: Number, required: true }, // The final cost/proceeds including fees
  fees: {
    brokerage: { type: Number, default: 0 },
    stt: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  }
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);
