import mongoose from 'mongoose';

const busLocationSchema = new mongoose.Schema({
  busId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true
  },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  speed: {
    type: Number,
    default: 0
  },
  heading: {
    type: Number,
    default: 0
  },
  nextStopIndex: {
    type: Number,
    default: 0
  },
  estimatedArrival: {
    type: Date
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient location queries
busLocationSchema.index({ busId: 1, lastUpdated: -1 });

export default mongoose.model('BusLocation', busLocationSchema);