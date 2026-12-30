import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['frontend', 'backend', 'AI', 'business', 'tools'], required: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'] }
}, { timestamps: true });

export default mongoose.model('Skill', skillSchema);
