import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  stopIndex: {
    type: Number,
    required: true
  }
});

const routeSchema = new mongoose.Schema({
  routeNumber: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  stops: [stopSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  distance: {
    type: Number, // in kilometers
    default: 0
  },
  estimatedDuration: {
    type: Number, // in minutes
    default: 0
  },
  fare: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model('Route', routeSchema);