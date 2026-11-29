import app from "./app";
import { env } from "./config/env";
import { initDB } from "./database";


const bootstrap = async (): Promise<void> => {
  try {
    await initDB();
    app.listen(env.PORT, () => {
      console.log(`EventHive API listening on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

bootstrap();