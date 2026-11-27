'use strict';

const axios = require('axios');

const DEMO_PREFIX = '[DEMO DATA]';
const CUSTOMER_EMAIL_PREFIX = 'demo.lead.';
const propertyImages = [
  'photo-1600596542815-ffad4c1539a9',
  'photo-1600607687939-ce8a6c25118c',
  'photo-1600566753086-00f18fb6b3ea',
  'photo-1600585154340-be6161a56a0c',
  'photo-1600047509807-ba8f99d2cdde',
  'photo-1600607687920-4e2a09cf159d',
  'photo-1600566753190-17f0baa2a6c3',
];

const cities = [
  { city: 'Austin', state: 'TX', zip: '78701', basePrice: 485000 },
  { city: 'Denver', state: 'CO', zip: '80202', basePrice: 565000 },
  { city: 'Raleigh', state: 'NC', zip: '27601', basePrice: 395000 },
  { city: 'Phoenix', state: 'AZ', zip: '85004', basePrice: 425000 },
  { city: 'Tampa', state: 'FL', zip: '33602', basePrice: 410000 },
  { city: 'Charlotte', state: 'NC', zip: '28202', basePrice: 440000 },
  { city: 'Nashville', state: 'TN', zip: '37201', basePrice: 510000 },
];

const propertyStyles = [
  { name: 'Modern Craftsman', type: 'SINGLE_FAMILY', priceFactor: 1.12, bedrooms: 4, bathrooms: 3, size: 2380 },
  { name: 'Downtown Loft', type: 'CONDO', priceFactor: 0.82, bedrooms: 2, bathrooms: 2, size: 1180 },
  { name: 'Garden Townhome', type: 'TOWNHOUSE', priceFactor: 0.94, bedrooms: 3, bathrooms: 3, size: 1740 },
  { name: 'Bright Urban Apartment', type: 'APARTMENT', priceFactor: 0.58, bedrooms: 2, bathrooms: 1, size: 980 },
  { name: 'Courtyard Duplex', type: 'DUPLEX', priceFactor: 1.04, bedrooms: 3, bathrooms: 2, size: 1960 },
];

const firstNames = [
  'Avery', 'Jordan', 'Morgan', 'Riley', 'Casey', 'Taylor', 'Cameron',
  'Quinn', 'Reese', 'Parker', 'Drew', 'Rowan', 'Skyler', 'Jamie',
  'Emerson', 'Finley', 'Hayden', 'Kendall', 'Logan', 'Payton',
  'Sage', 'Shiloh', 'Sydney', 'Blake', 'Dakota', 'Elliot', 'Frankie',
  'Harper', 'Jules', 'Kai', 'Lane', 'Micah', 'Noel', 'Oakley', 'Remy',
];

const lastNames = [
  'Anderson', 'Bennett', 'Carter', 'Diaz', 'Ellis', 'Foster', 'Garcia',
  'Hayes', 'Ingram', 'James', 'Kim', 'Lewis', 'Mitchell', 'Nguyen',
  'Owens', 'Patel', 'Quinn', 'Reed', 'Shah', 'Turner', 'Upton',
  'Vasquez', 'Walker', 'Xu', 'Young', 'Zimmerman', 'Brooks', 'Cole',
  'Dawson', 'Evans', 'Flores', 'Green', 'Howard', 'Irving', 'Jones',
];

const leadStages = ['NEW', 'CONTACTED', 'QUALIFIED', 'VIEWING', 'OFFER', 'WON', 'LOST'];
const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];
const leadSources = ['Website', 'Referral', 'Open house', 'Property portal', 'Social media', 'Returning client'];
const streetNames = [
  'Willow Creek', 'Cedar Ridge', 'Maple Grove', 'Riverside', 'Hilltop',
  'Parkview', 'Meadowbrook', 'Oak Terrace', 'Sunset Valley', 'Lakewood',
];
const streetTypes = ['Drive', 'Lane', 'Avenue', 'Street', 'Way'];

const parseCount = (flag, fallback) => {
  const index = process.argv.indexOf(flag);
  if (index === -1) return fallback;
  const value = Number(process.argv[index + 1]);
  if (!Number.isInteger(value) || value < 30 || value > 40) {
    throw new Error(`${flag} must be a whole number between 30 and 40.`);
  }
  return value;
};

const formatDateTime = (date) => {
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const buildProperties = (count) => Array.from({ length: count }, (_, index) => {
  const city = cities[index % cities.length];
  const style = propertyStyles[index % propertyStyles.length];
  const serial = String(index + 1).padStart(2, '0');
  const street = streetNames[index % streetNames.length];
  const status = index % 12 === 10
    ? 'PENDING'
    : index % 12 === 11
      ? 'FOR_RENT'
      : 'FOR_SALE';
  const price = Math.round((city.basePrice * style.priceFactor + (index % 5) * 12500) / 1000) * 1000;

  return {
    title: `${DEMO_PREFIX} ${style.name} · ${city.city} #${serial}`,
    description: `Synthetic demonstration listing in ${city.city}, created for CRM testing. This ${style.name.toLowerCase()} features a practical layout, natural light, flexible living space, and convenient access to neighborhood amenities.`,
    price,
    address: `${1000 + index * 11} ${street} ${streetTypes[index % streetTypes.length]}`,
    city: city.city,
    state: city.state,
    zipCode: city.zip,
    bedrooms: style.bedrooms,
    bathrooms: style.bathrooms,
    squareFeet: style.size + (index % 4) * 85,
    propertyType: style.type,
    status,
    imageUrl: `https://images.unsplash.com/${propertyImages[index % propertyImages.length]}?auto=format&fit=crop&w=1400&q=85`,
    features: 'Open-plan living, energy-efficient appliances, dedicated storage, updated finishes',
    amenities: 'Walkable neighborhood, nearby parks, transit access, local dining',
  };
});

const buildCustomer = (index, properties) => {
  const serial = String(index + 1).padStart(2, '0');
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[index % lastNames.length];
  const property = properties[index % properties.length];
  const followUp = new Date();
  followUp.setDate(followUp.getDate() + ((index % 9) - 2));
  followUp.setHours(10 + (index % 7), (index % 4) * 15, 0, 0);

  return {
    firstName,
    lastName,
    email: `${CUSTOMER_EMAIL_PREFIX}${serial}@example.test`,
    phone: `+1-202-555-${String(100 + index).padStart(4, '0')}`,
    company: index % 3 === 0 ? `${lastName} Property Group` : '',
    notes: `Synthetic demo lead interested in ${property.title.replace(`${DEMO_PREFIX} `, '')}. Budget and timeline are for demonstration only.`,
    leadSource: leadSources[index % leadSources.length],
    leadStage: leadStages[index % leadStages.length],
    leadPriority: priorities[index % priorities.length],
    nextFollowUpAt: formatDateTime(followUp),
    estimatedValue: property.price,
    interestedPropertyId: property.id,
  };
};

const runWithConcurrency = async (items, concurrency, callback) => {
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;
      await callback(items[currentIndex], currentIndex);
    }
  });
  await Promise.all(workers);
};

const main = async () => {
  const propertyCount = parseCount('--properties', 35);
  const customerCount = parseCount('--customers', 35);
  const apiBaseUrl = (process.env.CRM_API_URL || 'http://localhost:9090/api').replace(/\/+$/, '');
  const token = process.env.CRM_API_TOKEN;

  if (!token || !token.trim()) {
    throw new Error('Set CRM_API_TOKEN to a manager/admin JWT before running the seeder.');
  }

  const api = axios.create({
    baseURL: apiBaseUrl,
    timeout: 30000,
    headers: {
      Authorization: `Bearer ${token.trim()}`,
      'Content-Type': 'application/json',
    },
  });

  const existingProperties = [];
  let page = 0;
  let totalPages = 1;
  while (page < totalPages) {
    const response = await api.get('/properties', { params: { page, size: 100 } });
    existingProperties.push(...response.data.content);
    totalPages = response.data.totalPages;
    page += 1;
  }

  const existingDemoTitles = new Set(
    existingProperties
      .filter((property) => property.title.startsWith(DEMO_PREFIX))
      .map((property) => property.title)
  );
  const propertyPayloads = buildProperties(propertyCount);
  const missingProperties = propertyPayloads.filter((property) => !existingDemoTitles.has(property.title));
  let createdProperties = [];

  if (missingProperties.length > 0) {
    const response = await api.post('/properties/bulk', missingProperties);
    createdProperties = response.data;
  }

  const demoProperties = new Map(
    existingProperties
      .filter((property) => property.title.startsWith(DEMO_PREFIX))
      .map((property) => [property.title, property])
  );
  createdProperties.forEach((property) => demoProperties.set(property.title, property));

  const orderedProperties = propertyPayloads
    .map((property) => demoProperties.get(property.title))
    .filter(Boolean);

  if (orderedProperties.length !== propertyCount) {
    throw new Error(`Expected ${propertyCount} demo properties, found ${orderedProperties.length}.`);
  }

  const propertiesMissingImages = orderedProperties.filter((property) => !property.imageUrl);
  const imageUpdateFailures = [];
  let updatedPropertyImages = 0;
  await runWithConcurrency(propertiesMissingImages, 4, async (property) => {
    try {
      await api.patch(`/properties/${property.id}/image`, {
        imageUrl: propertyPayloads.find((payload) => payload.title === property.title).imageUrl,
      });
      updatedPropertyImages += 1;
    } catch (error) {
      imageUpdateFailures.push({
        title: property.title,
        message: error.response?.data?.message || error.message,
      });
    }
  });

  const customerResponse = await api.get('/customers/all');
  const existingCustomerEmails = new Set(customerResponse.data.map((customer) => customer.email));
  const missingCustomers = Array.from({ length: customerCount }, (_, index) => buildCustomer(index, orderedProperties))
    .filter((customer) => !existingCustomerEmails.has(customer.email));
  let createdCustomerCount = 0;
  const failures = [];

  await runWithConcurrency(missingCustomers, 4, async (customer) => {
    try {
      await api.post('/customers', customer);
      createdCustomerCount += 1;
    } catch (error) {
      failures.push({
        email: customer.email,
        message: error.response?.data?.message || error.message,
      });
    }
  });

  console.log(`Demo data complete: ${createdProperties.length} properties created, ${updatedPropertyImages} existing properties given images, ${createdCustomerCount} CRM leads created.`);
  console.log(`Already present and skipped: ${propertyCount - missingProperties.length} properties, ${customerCount - missingCustomers.length} CRM leads.`);

  if (imageUpdateFailures.length > 0) {
    console.error(`${imageUpdateFailures.length} demo property image(s) could not be updated:`);
    imageUpdateFailures.forEach((failure) => console.error(`- ${failure.title}: ${failure.message}`));
  }

  if (failures.length > 0 || imageUpdateFailures.length > 0) {
    process.exitCode = 1;
  }

  if (failures.length > 0) {
    console.error(`${failures.length} CRM lead(s) could not be created:`);
    failures.forEach((failure) => console.error(`- ${failure.email}: ${failure.message}`));
    process.exitCode = 1;
  }
};

main().catch((error) => {
  const message = error.response?.data?.message || error.message;
  if (error.response?.status === 401 || error.response?.status === 403) {
    console.error(`Authentication/permission error (${error.response.status}). Use a valid manager/admin token.`);
  } else {
    console.error(`Demo data seeding failed: ${message}`);
  }
  process.exitCode = 1;
});
