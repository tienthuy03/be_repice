require('dotenv').config();
const { sequelize } = require('../src/models');

const tables = [
  'Users',
  'Recipes',
  'Reviews',
  'Favorites',
  'ShoppingItems',
  'Follows',
  'ReviewLikes',
  'Comments',
  'MealPlans',
  'SavedShoppingLists',
  'UserNutritions',
  'ChefProfiles',
  'Badges',
  'UserBadges',
  'Challenges',
  'UserChallenges',
];

async function fixSequences() {
  console.log('🔧 Đang reset sequences cho tất cả các bảng...\n');

  for (const table of tables) {
    try {
      await sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('"${table}"', 'id'),
          COALESCE((SELECT MAX(id) FROM "${table}"), 0) + 1,
          false
        );
      `);

      const [[{ max }]] = await sequelize.query(`SELECT MAX(id) FROM "${table}"`);
      console.log(`  ✅ ${table.padEnd(20)} → next ID = ${(max || 0) + 1}`);
    } catch (err) {
      // Bảng không tồn tại hoặc không có sequence → bỏ qua
      console.log(`  ⚠️  ${table.padEnd(20)} → bỏ qua (${err.message.split('\n')[0]})`);
    }
  }

  console.log('\n✅ Hoàn tất! Tất cả sequences đã được reset.\n');
  process.exit(0);
}

fixSequences().catch(err => {
  console.error('❌ Lỗi:', err.message);
  process.exit(1);
});
