import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Route from '../models/Route.js';
import Bus from '../models/Bus.js';
import BusLocation from '../models/BusLocation.js';

dotenv.config();

// Sample data for small cities in India
const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-transport');
    
    // Clear existing data
    await User.deleteMany({});
    await Route.deleteMany({});
    await Bus.deleteMany({});
    await BusLocation.deleteMany({});
    
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Transport Admin',
      email: 'admin@transport.gov.in',
      password: 'admin123',
      role: 'admin',
      phone: '+91-9876543210'
    });

    // Create sample users
    const users = await User.create([
      {
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        password: 'user123',
        phone: '+91-9876543211',
        preferences: { language: 'hi' }
      },
      {
        name: 'Priya Singh',
        email: 'priya@example.com', 
        password: 'user123',
        phone: '+91-9876543212'
      },
      {
        name: 'Bus Driver 1',
        email: 'driver1@transport.com',
        password: 'driver123',
        role: 'driver',
        phone: '+91-9876543213'
      }
    ]);

    console.log('👥 Created users');

    // Create routes for a tier-2 city (example: Nashik, Maharashtra)
    const routes = await Route.create([
      {
        routeNumber: 'R001',
        name: 'Railway Station to IT Park',
        description: 'Connects railway station to major IT companies',
        stops: [
          { name: 'Railway Station', coordinates: { lat: 20.0063, lng: 73.7904 }, stopIndex: 0 },
          { name: 'City Center', coordinates: { lat: 20.0167, lng: 73.7834 }, stopIndex: 1 },
          { name: 'College Road', coordinates: { lat: 20.0234, lng: 73.7756 }, stopIndex: 2 },
          { name: 'Hospital Junction', coordinates: { lat: 20.0298, lng: 73.7689 }, stopIndex: 3 },
          { name: 'IT Park Gate 1', coordinates: { lat: 20.0365, lng: 73.7612 }, stopIndex: 4 },
          { name: 'IT Park Main', coordinates: { lat: 20.0398, lng: 73.7578 }, stopIndex: 5 }
        ],
        distance: 8.5,
        estimatedDuration: 35,
        fare: 15
      },
      {
        routeNumber: 'R002',
        name: 'Bus Stand to University',
        description: 'Serves students and university staff',
        stops: [
          { name: 'Central Bus Stand', coordinates: { lat: 20.0089, lng: 73.7923 }, stopIndex: 0 },
          { name: 'Market Square', coordinates: { lat: 20.0156, lng: 73.7856 }, stopIndex: 1 },
          { name: 'Government Office', coordinates: { lat: 20.0223, lng: 73.7798 }, stopIndex: 2 },
          { name: 'Police Station', coordinates: { lat: 20.0289, lng: 73.7734 }, stopIndex: 3 },
          { name: 'University Gate', coordinates: { lat: 20.0356, lng: 73.7667 }, stopIndex: 4 },
          { name: 'University Main Campus', coordinates: { lat: 20.0389, lng: 73.7623 }, stopIndex: 5 }
        ],
        distance: 7.2,
        estimatedDuration: 30,
        fare: 12
      },
      {
        routeNumber: 'R003',
        name: 'Old City to New Town',
        description: 'Connects historical area to modern residential zones',
        stops: [
          { name: 'Old City Center', coordinates: { lat: 19.9987, lng: 73.7945 }, stopIndex: 0 },
          { name: 'Temple Road', coordinates: { lat: 20.0034, lng: 73.7867 }, stopIndex: 1 },
          { name: 'Shopping Mall', coordinates: { lat: 20.0089, lng: 73.7789 }, stopIndex: 2 },
          { name: 'Residential Complex A', coordinates: { lat: 20.0145, lng: 73.7712 }, stopIndex: 3 },
          { name: 'New Town Square', coordinates: { lat: 20.0198, lng: 73.7634 }, stopIndex: 4 }
        ],
        distance: 6.8,
        estimatedDuration: 28,
        fare: 10
      },
      {
        routeNumber: 'R004',
        name: 'Industrial Area Circular',
        description: 'Serves manufacturing and industrial zones',
        stops: [
          { name: 'Industrial Gate 1', coordinates: { lat: 19.9912, lng: 73.8023 }, stopIndex: 0 },
          { name: 'Factory Zone A', coordinates: { lat: 19.9856, lng: 73.8089 }, stopIndex: 1 },
          { name: 'Worker Housing', coordinates: { lat: 19.9798, lng: 73.8156 }, stopIndex: 2 },
          { name: 'Industrial Canteen', coordinates: { lat: 19.9834, lng: 73.8198 }, stopIndex: 3 },
          { name: 'Factory Zone B', coordinates: { lat: 19.9889, lng: 73.8134 }, stopIndex: 4 },
          { name: 'Industrial Gate 2', coordinates: { lat: 19.9923, lng: 73.8067 }, stopIndex: 5 }
        ],
        distance: 9.1,
        estimatedDuration: 40,
        fare: 18
      }
    ]);

    console.log('🛣️  Created routes');

    // Create buses
    const buses = await Bus.create([
      {
        busNumber: 'MH-15-AB-1234',
        routeId: routes[0]._id,
        driverName: 'Suresh Patil',
        driverPhone: '+91-9876543220',
        capacity: 45,
        currentCapacity: 23,
        status: 'running',
        vehicleType: 'bus'
      },
      {
        busNumber: 'MH-15-CD-5678',
        routeId: routes[0]._id,
        driverName: 'Ramesh Kumar',
        driverPhone: '+91-9876543221',
        capacity: 45,
        currentCapacity: 18,
        status: 'running',
        vehicleType: 'bus'
      },
      {
        busNumber: 'MH-15-EF-9012',
        routeId: routes[1]._id,
        driverName: 'Vijay Singh',
        driverPhone: '+91-9876543222',
        capacity: 40,
        currentCapacity: 15,
        status: 'running',
        vehicleType: 'bus'
      },
      {
        busNumber: 'MH-15-GH-3456',
        routeId: routes[2]._id,
        driverName: 'Ashok Mehta',
        driverPhone: '+91-9876543223',
        capacity: 35,
        currentCapacity: 8,
        status: 'stopped',
        vehicleType: 'minibus'
      },
      {
        busNumber: 'MH-15-IJ-7890',
        routeId: routes[3]._id,
        driverName: 'Ganesh Yadav',
        driverPhone: '+91-9876543224',
        capacity: 50,
        currentCapacity: 32,
        status: 'running',
        vehicleType: 'bus'
      }
    ]);

    console.log('🚌 Created buses');

    // Create initial bus locations
    const busLocations = await BusLocation.create([
      {
        busId: buses[0]._id,
        coordinates: { lat: 20.0167, lng: 73.7834 }, // At City Center
        speed: 25,
        heading: 45,
        nextStopIndex: 2,
        lastUpdated: new Date()
      },
      {
        busId: buses[1]._id,
        coordinates: { lat: 20.0298, lng: 73.7689 }, // At Hospital Junction
        speed: 30,
        heading: 90,
        nextStopIndex: 4,
        lastUpdated: new Date()
      },
      {
        busId: buses[2]._id,
        coordinates: { lat: 20.0223, lng: 73.7798 }, // At Government Office
        speed: 20,
        heading: 135,
        nextStopIndex: 3,
        lastUpdated: new Date()
      },
      {
        busId: buses[3]._id,
        coordinates: { lat: 20.0089, lng: 73.7789 }, // At Shopping Mall (stopped)
        speed: 0,
        heading: 180,
        nextStopIndex: 3,
        lastUpdated: new Date()
      },
      {
        busId: buses[4]._id,
        coordinates: { lat: 19.9856, lng: 73.8089 }, // At Factory Zone A
        speed: 35,
        heading: 270,
        nextStopIndex: 2,
        lastUpdated: new Date()
      }
    ]);

    console.log('📍 Created bus locations');

    console.log(`
✅ Seed data created successfully!
📊 Summary:
   - Users: ${users.length + 1} (including admin)
   - Routes: ${routes.length}
   - Buses: ${buses.length}
   - Bus Locations: ${busLocations.length}

🔐 Admin Login:
   Email: admin@transport.gov.in
   Password: admin123

👤 Sample User Login:
   Email: rahul@example.com
   Password: user123
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed data creation failed:', error);
    process.exit(1);
  }
};

seedData();