const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Property = require('../models/Property');
const Favorite = require('../models/Favorite');
const Inquiry = require('../models/Inquiry');
const Message = require('../models/Message');

// Stable, direct Unsplash CDN photo IDs (source.unsplash.com's random-redirect
// service was shut down and now returns 503 for every request, so we pin to
// specific known-good photos instead).
const PROPERTY_PHOTO_IDS = [
  'photo-1600585154340-be6161a56a0c',
  'photo-1560518883-ce09059eeffa',
  'photo-1512917774080-9991f1c4c750',
  'photo-1600596542815-ffad4c1539a9',
  'photo-1600607687939-ce8a6c25118c',
  'photo-1613977257363-707ba9348227',
  'photo-1580587771525-78b9dba3b914',
  'photo-1568605114967-8130f3a36994',
  'photo-1570129477492-45c003edd2be',
  'photo-1583608205776-bfd35f0d9f83',
  'photo-1502672260266-1c1ef2d93688',
  'photo-1416331108676-a22ccb276e35',
  'photo-1523217582562-09d0def993a6',
  'photo-1524230572899-a752b3835840',
  'photo-1502005229762-cf1b2da7c5d6',
  'photo-1494203484021-3c454daf695d',
  'photo-1522708323590-d24dbb6b0267',
  'photo-1484154218962-a197022b5858',
  'photo-1615873968403-89e068629265',
  'photo-1615529182904-14819c35db37',
];

const propertyImage = (index) => {
  const photoId = PROPERTY_PHOTO_IDS[index % PROPERTY_PHOTO_IDS.length];
  return {
    url: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`,
    publicId: '',
  };
};

const AGENTS = [
  {
    fullName: 'Ava Johnson',
    email: 'ava.johnson@example.com',
    phone: '+12025550101',
    password: 'password123',
    role: 'agent',
    isAgent: true,
    bio: 'Residential real estate agent with a focus on homes and condos in the Seattle area.',
    location: 'Seattle, WA, United States',
  },
  {
    fullName: 'Mateo Brooks',
    email: 'mateo.brooks@example.com',
    phone: '+12025550102',
    password: 'password123',
    role: 'agent',
    isAgent: true,
    bio: 'Real estate agent helping clients compare residential and commercial properties.',
    location: 'Austin, TX, United States',
  },
  {
    fullName: 'Priya Shah',
    email: 'priya.shah@example.com',
    phone: '+12025550103',
    password: 'password123',
    role: 'agent',
    isAgent: true,
    bio: 'Property specialist covering residential listings and urban investment properties.',
    location: 'Miami, FL, United States',
  },
  {
    fullName: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    phone: '+12025550104',
    password: 'password123',
    role: 'agent',
    isAgent: true,
    bio: 'Licensed agent with experience in residential sales and leasing.',
    location: 'Denver, CO, United States',
  },
  {
    fullName: 'Camille Rivera',
    email: 'camille.rivera@example.com',
    phone: '+12025550105',
    password: 'password123',
    role: 'agent',
    isAgent: true,
    bio: 'Rental and sales agent focused on clear listing details and responsive service.',
    location: 'Chicago, IL, United States',
  },
];

const PROPERTY_TEMPLATES = [
  {
    title: 'Modern 3 Bedroom Apartment',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 2850,
    address: '100 Harborlight Avenue',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98109',
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    area: 1260,
    yearBuilt: 2021,
    description:
      'A contemporary apartment with an open-plan living area, large windows, in-unit laundry, and access to a shared fitness room.',
    amenities: ['Secure Entry', 'Fitness Center', 'Parking'],
    features: ['Updated Kitchen', 'Air Conditioning', 'Balcony'],
    isFeatured: true,
  },
  {
    title: 'Updated 4 Bedroom Townhouse',
    propertyType: 'house',
    listingType: 'sale',
    price: 835000,
    address: '240 Juniper Bend',
    city: 'Austin',
    state: 'TX',
    postalCode: '78704',
    bedrooms: 4,
    bathrooms: 3,
    parkingSpaces: 2,
    area: 2180,
    yearBuilt: 2019,
    description:
      'A well-maintained townhouse with a private patio, energy-efficient windows, and convenient access to neighborhood shops.',
    amenities: ['Attached Garage', 'Patio', 'Energy-Efficient Windows'],
    features: ['Updated Kitchen', 'Walk-in Closet', 'En-suite Bathroom'],
    isFeatured: true,
  },
  {
    title: 'Downtown 2 Bedroom Condominium',
    propertyType: 'apartment',
    listingType: 'sale',
    price: 690000,
    address: '18 Solstice Place',
    city: 'Miami',
    state: 'FL',
    postalCode: '33130',
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    area: 1420,
    yearBuilt: 2020,
    description:
      'A bright condominium with a covered balcony, secure building access, and shared rooftop seating near downtown services.',
    amenities: ['Secure Entry', 'Elevator', 'Rooftop Terrace'],
    features: ['Stone Countertops', 'Balcony', 'In-unit Laundry'],
    isFeatured: true,
  },
  {
    title: 'Two Bedroom Garden Apartment',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 2650,
    address: '75 Alderstone Road',
    city: 'Denver',
    state: 'CO',
    postalCode: '80206',
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    area: 1090,
    yearBuilt: 2018,
    description:
      'A garden-level apartment with a separate dining nook, private entrance, and access to a landscaped shared courtyard.',
    amenities: ['Secure Entry', 'Courtyard', 'Parking'],
    features: ['Hardwood Floors', 'Updated Kitchen'],
    isFeatured: false,
  },
  {
    title: 'Renovated 3 Bedroom Brick Home',
    propertyType: 'house',
    listingType: 'sale',
    price: 489000,
    address: '410 Maple Crossing',
    city: 'Chicago',
    state: 'IL',
    postalCode: '60614',
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    area: 1940,
    yearBuilt: 2017,
    description:
      'A renovated brick home with a finished lower level, landscaped outdoor space, and a detached two-car garage.',
    amenities: ['Garage', 'Garden', 'Finished Basement'],
    features: ['Updated Kitchen', 'Central Heating'],
    isFeatured: false,
  },
  {
    title: 'Contemporary 4 Bedroom Home',
    propertyType: 'villa',
    listingType: 'sale',
    price: 980000,
    address: '820 Briar Summit Drive',
    city: 'Atlanta',
    state: 'GA',
    postalCode: '30318',
    bedrooms: 4,
    bathrooms: 5,
    parkingSpaces: 3,
    area: 3260,
    yearBuilt: 2022,
    description:
      'A contemporary home with a screened porch, landscaped yard, energy-conscious fixtures, and a flexible bonus room.',
    amenities: ['Screened Porch', 'Landscaped Yard', 'EV Charging'],
    features: ['Smart Thermostat', 'Walk-in Pantry', 'Bonus Room'],
    isFeatured: true,
  },
  {
    title: 'Central Office Suite',
    propertyType: 'office',
    listingType: 'rent',
    price: 4200,
    address: '55 Market Lantern Street',
    city: 'Charlotte',
    state: 'NC',
    postalCode: '28202',
    bedrooms: 0,
    bathrooms: 2,
    parkingSpaces: 4,
    area: 1850,
    yearBuilt: 2016,
    description:
      'A light-filled office suite with a reception area, two private meeting rooms, and shared building conference facilities.',
    amenities: ['Elevator', 'Secure Entry', 'Conference Facilities'],
    features: ['Open Floor Plan', 'Meeting Rooms', 'Reception Area'],
    isFeatured: false,
  },
  {
    title: 'Street-Level Retail Suite',
    propertyType: 'shop',
    listingType: 'rent',
    price: 3100,
    address: '260 Cumberland Row',
    city: 'Nashville',
    state: 'TN',
    postalCode: '37203',
    bedrooms: 0,
    bathrooms: 1,
    parkingSpaces: 2,
    area: 980,
    yearBuilt: 2015,
    description:
      'A flexible storefront with broad street-facing windows, a rear storage room, and a dedicated customer entrance.',
    amenities: ['Secure Entry', 'Street Parking'],
    features: ['Display Windows', 'Storage Room'],
    isFeatured: false,
  },
  {
    title: 'Multi-Tenant Commercial Building',
    propertyType: 'commercial',
    listingType: 'sale',
    price: 1420000,
    address: '900 Foundry Square',
    city: 'Columbus',
    state: 'OH',
    postalCode: '43215',
    bedrooms: 0,
    bathrooms: 4,
    parkingSpaces: 18,
    area: 7600,
    yearBuilt: 2014,
    description:
      'A commercial property with multiple leasable suites, shared parking, a loading area, and prominent building signage.',
    amenities: ['Secure Entry', 'Loading Area', 'Ample Parking'],
    features: ['Multiple Suites', 'Signage Space'],
    isFeatured: false,
  },
  {
    title: 'Residential Development Parcel',
    propertyType: 'land',
    listingType: 'sale',
    price: 275000,
    address: '1400 Pinecrest Terrace',
    city: 'Raleigh',
    state: 'NC',
    postalCode: '27601',
    bedrooms: 0,
    bathrooms: 0,
    parkingSpaces: 0,
    area: 9200,
    yearBuilt: undefined,
    description:
      'A level residential parcel with street access and utility connections nearby. Buyers should confirm permitted uses and site details.',
    amenities: ['Street Access'],
    features: ['Level Parcel', 'Utility Access Nearby'],
    isFeatured: false,
  },
  {
    title: 'Six Bedroom Craftsman Residence',
    propertyType: 'house',
    listingType: 'sale',
    price: 1675000,
    address: '380 Cypress Harbor Lane',
    city: 'San Diego',
    state: 'CA',
    postalCode: '92103',
    bedrooms: 6,
    bathrooms: 5,
    parkingSpaces: 4,
    area: 4120,
    yearBuilt: 2021,
    description:
      'A craftsman residence with a covered deck, solar panels, a landscaped yard, and several flexible-use rooms.',
    amenities: ['Solar Panels', 'Covered Deck', 'Landscaped Yard'],
    features: ['Smart Home System', 'Home Office', 'Walk-in Pantry'],
    isFeatured: true,
  },
  {
    title: 'Compact 1 Bedroom Studio',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 2250,
    address: '65 Lantern Hill Court',
    city: 'Boston',
    state: 'MA',
    postalCode: '02118',
    bedrooms: 1,
    bathrooms: 1,
    parkingSpaces: 1,
    area: 690,
    yearBuilt: 2019,
    description:
      'A compact studio with built-in storage, efficient kitchen appliances, and convenient access to public transit.',
    amenities: ['Secure Entry', 'Bike Storage'],
    features: ['Built-in Storage', 'Updated Kitchenette'],
    isFeatured: false,
  },
  {
    title: 'Waterfront 3 Bedroom Condominium',
    propertyType: 'apartment',
    listingType: 'sale',
    price: 760000,
    address: '510 Palmetto Quay',
    city: 'Tampa',
    state: 'FL',
    postalCode: '33602',
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    area: 1870,
    yearBuilt: 2020,
    description:
      'A waterfront condominium with floor-to-ceiling windows, a private balcony, and shared access to a fitness room.',
    amenities: ['Waterfront View', 'Secure Entry', 'Fitness Center'],
    features: ['Floor-to-ceiling Windows', 'Private Balcony'],
    isFeatured: true,
  },
  {
    title: 'Three Bedroom Townhome',
    propertyType: 'house',
    listingType: 'rent',
    price: 3400,
    address: '720 Elmstone Avenue',
    city: 'Dallas',
    state: 'TX',
    postalCode: '75201',
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    area: 1760,
    yearBuilt: 2020,
    description:
      'A townhome with an attached garage, private courtyard, modern appliances, and a dedicated work area.',
    amenities: ['Secure Entry', 'Courtyard', 'Attached Garage'],
    features: ['Updated Kitchen', 'Balcony', 'Work Area'],
    isFeatured: false,
  },
  {
    title: 'Five Bedroom Hilltop Home',
    propertyType: 'house',
    listingType: 'sale',
    price: 625000,
    address: '305 Summit Meadow Way',
    city: 'Boise',
    state: 'ID',
    postalCode: '83702',
    bedrooms: 5,
    bathrooms: 3,
    parkingSpaces: 3,
    area: 2840,
    yearBuilt: 2018,
    description:
      'A five-bedroom home with mountain views, a landscaped garden, a covered patio, and a separate study.',
    amenities: ['Garden', 'Covered Patio', 'Mountain Views'],
    features: ['Updated Kitchen', 'Study', 'Walk-in Closet'],
    isFeatured: true,
  },
  {
    title: 'Serviced 2 Bedroom Apartment',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 2950,
    address: '440 Silver Birch Street',
    city: 'Portland',
    state: 'OR',
    postalCode: '97205',
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    area: 1180,
    yearBuilt: 2021,
    description:
      'A furnished apartment with optional cleaning service, on-site maintenance, secure package storage, and a shared gym.',
    amenities: ['Secure Entry', 'Package Storage', 'Fitness Center'],
    features: ['Furnished', 'Air Conditioning', 'In-unit Laundry'],
    isFeatured: false,
  },
];

const seedDatabase = async () => {
  await connectDB();

  const shouldDestroy = process.argv.includes('--destroy');

  await Promise.all([
    User.deleteMany(),
    Property.deleteMany(),
    Favorite.deleteMany(),
    Inquiry.deleteMany(),
    Message.deleteMany(),
  ]);

  console.log('Existing data cleared.');

  if (shouldDestroy) {
    console.log('Database destroyed successfully.');
    process.exit(0);
  }

  const admin = await User.create({
    fullName: process.env.ADMIN_NAME || 'Platform Admin',
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    phone: process.env.ADMIN_PHONE || '+12025550100',
    password: process.env.ADMIN_PASSWORD || 'change-me-now',
    role: 'admin',
  });
  console.log(`Admin created: ${admin.email}`);

  // Created one-by-one via .create() (not insertMany) so each document runs
  // through the pre('save') hook that hashes the password - insertMany
  // bypasses Mongoose middleware and would silently store plaintext passwords.
  const agents = await Promise.all(
    AGENTS.map((agent) => User.create(agent))
  );
  console.log(`${agents.length} agents created.`);

  const properties = PROPERTY_TEMPLATES.map((template, index) => {
    const owner = agents[index % agents.length];
    const imageCount = 3 + (index % 3);
    const images = Array.from({ length: imageCount }, (_, i) => propertyImage(index * 3 + i));

    return {
      ...template,
      country: 'United States',
      currency: 'USD',
      areaUnit: 'sq ft',
      rentPeriod: template.listingType === 'rent' ? 'monthly' : 'monthly',
      owner: owner._id,
      images,
      status: 'approved',
      views: Math.floor(Math.random() * 500),
    };
  });

  const createdProperties = await Property.insertMany(properties);
  console.log(`${createdProperties.length} properties created.`);

  console.log('\nSeed completed successfully.');
  console.log('----------------------------------------');
  console.log(`Admin login -> email: ${admin.email} | password: ${process.env.ADMIN_PASSWORD || 'change-me-now'}`);
  console.log('Agent login (any) -> password: password123');
  agents.forEach((agent) => console.log(`  - ${agent.email}`));
  console.log('----------------------------------------');

  process.exit(0);
};

seedDatabase().catch((error) => {
  console.error('Seed failed:', error);
  mongoose.connection.close();
  process.exit(1);
});
