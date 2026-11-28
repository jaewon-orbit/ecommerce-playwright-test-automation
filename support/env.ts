// Seeded accounts published with the Toolshop practice app.
// Override with environment variables when needed.
export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4200';
export const API_URL = process.env.API_URL ?? 'http://localhost:8091';

export const CUSTOMER = {
  email: process.env.CUSTOMER_EMAIL ?? 'customer@practicesoftwaretesting.com',
  password: process.env.CUSTOMER_PASSWORD ?? 'welcome01',
};
