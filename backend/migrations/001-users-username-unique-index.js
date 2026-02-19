module.exports = {
  async up(db) {
    await db.collection('users').createIndex(
      { username: 1 },
      {
        name: 'IDX_USERS_USERNAME_UNIQUE',
        unique: true
      }
    );
  },

  async down(db) {
    await db.collection('users').dropIndex('IDX_USERS_USERNAME_UNIQUE');
  }
};
