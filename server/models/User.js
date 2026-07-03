import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  virtualBalance: { type: Number, default: 1000000 },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
