const { createApp } = require('./src/app');
const { PORT } = require('./src/config');

(async () => {
  const app = await createApp();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
})();


