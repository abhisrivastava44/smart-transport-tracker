import mongoose from 'mongoose';

const busSchema = new mongoose.Schema({
  busNumber: {
    type: String,
    required: true,
    unique: true
  },
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  driverName: {
    type: String,
    required: true
  },
  driverPhone: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    default: 40
  },
  currentCapacity: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['running', 'stopped', 'maintenance', 'breakdown'],
    default: 'stopped'
  },
  vehicleType: {
    type: String,
    enum: ['bus', 'minibus', 'tempo'],
    default: 'bus'
  }
}, {
  timestamps: true
});

export default mongoose.model('Bus', busSchema);