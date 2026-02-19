const path = require('path');

function getDbNameFromMongoUri(mongoUri) {
  if (!mongoUri) {
    return null;
  }

  try {
    const parsed = new URL(mongoUri);
    const dbFromPath = parsed.pathname.replace(/^\//, '').split('/')[0];
    return dbFromPath || null;
  } catch (_error) {
    const match = mongoUri.match(/\/([^/?]+)(\?|$)/);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  }
}

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/mlweb';
const uriDbName = getDbNameFromMongoUri(mongoUri);
const databaseName = process.env.MONGO_DB_NAME || uriDbName || 'mlweb';

module.exports = {
  mongodb: {
    url: mongoUri,
    databaseName,
    options: {}
  },
  migrationsDir: path.join(__dirname, 'migrations'),
  changelogCollectionName: '_migrations',
  migrationFileExtension: '.js',
  useFileHash: false,
  moduleSystem: 'commonjs'
};
