import mongoose from 'mongoose';

const stockReportSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  reportText: { type: String, required: true },
  investmentScore: { type: Number, required: true },
  metrics: {
    fundamentalScore: Number,
    valuationScore: Number,
    technicalScore: Number,
    riskScore: Number,
  },
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('StockReport', stockReportSchema);
