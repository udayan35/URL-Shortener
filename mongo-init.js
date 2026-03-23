// MongoDB initialization script
// Creates the database, indexes, and a seed admin user

db = db.getSiblingDB('urlshortener');

// Create collections
db.createCollection('users');
db.createCollection('urls');

// Users indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });

// URLs indexes
db.urls.createIndex({ shortCode: 1 }, { unique: true });
db.urls.createIndex({ owner: 1, createdAt: -1 });
db.urls.createIndex({ tags: 1 });

print('✅ MongoDB initialized: collections and indexes created');
