// Mock Database Utility (No physical DB connection needed)
const query = (text, params) => {
  console.log('Mock DB Query:', text);
  return Promise.resolve({ rows: [] });
};

const testConnection = async () => true;

module.exports = {
  query,
  testConnection,
};
