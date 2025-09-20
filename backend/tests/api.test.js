const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;
jest.setTimeout(30000); // 30 seconds timeout


beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  // import after mongoose is connected
  app = require('../src/app');
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  // cleanup DB after each test
  const collections = Object.keys(mongoose.connection.collections);
  for (const collName of collections) {
    await mongoose.connection.collections[collName].deleteMany({});
  }
});

test('POST /api/vehicles should create a vehicle', async () => {
  const res = await request(app)
    .post('/api/vehicles')
    .send({ name: 'Truck-1', capacityKg: 2000, tyres: 6 });

  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('_id');
  expect(res.body.name).toBe('Truck-1');
});

test('GET /api/vehicles/available should return available vehicles', async () => {
  // add one vehicle
  await request(app)
    .post('/api/vehicles')
    .send({ name: 'Mini-Truck', capacityKg: 1000, tyres: 4 });

  const startTime = new Date().toISOString();

  const res = await request(app)
    .get('/api/vehicles/available')
    .query({
      capacityRequired: 500,
      fromPincode: '100000',
      toPincode: '100010',
      startTime
    });

  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body[0].name).toBe('Mini-Truck');
});

test('POST /api/bookings should create a booking and handle conflict', async () => {
  const vehicleRes = await request(app)
    .post('/api/vehicles')
    .send({ name: 'Van', capacityKg: 1200, tyres: 4 });

  const vehicleId = vehicleRes.body._id;
  const startTime = new Date().toISOString();

  // First booking (should succeed)
  const booking1 = await request(app).post('/api/bookings').send({
    vehicleId,
    fromPincode: '100000',
    toPincode: '100005',
    startTime,
    customerId: 'cust-1'
  });

  expect(booking1.status).toBe(201);

  // Second booking with overlapping window (should fail with 409)
  const booking2 = await request(app).post('/api/bookings').send({
    vehicleId,
    fromPincode: '100000',
    toPincode: '100005',
    startTime,
    customerId: 'cust-2'
  });

  expect(booking2.status).toBe(409);
});
