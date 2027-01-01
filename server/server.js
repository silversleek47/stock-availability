import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 8000;

try {
  await connectDB();
  app.listen(port, (error) => {
    if (error) {
      console.error(`Could not start: ${error.message}`);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${port}`);
  });
} catch (error) {
  console.error(`Could not start: ${error.message}`);
  process.exit(1);
}
