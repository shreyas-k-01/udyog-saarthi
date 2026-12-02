import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true }, passwordHash: { type: String, required: true },
  role: { type: String, enum: ['candidate','employer','admin'], default: 'candidate' }, company: { type: String, trim: true, default: '' }, skills: [String], education: String, experience: String, interests: [String], location: String, accommodations: [String],
  disabilityType: { type: String, default: '' }, disabilityPercentage: { type: Number, min: 0, max: 100, default: null },
  disabilityState: { type: String, default: '' }, udidReference: { type: String, default: '' }, udidStatus: { type: String, enum: ['not_submitted','pending','verified','rejected'], default: 'not_submitted' }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
