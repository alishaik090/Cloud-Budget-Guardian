import "dotenv/config";
import { connectDatabase } from "./config/database.js";
import { validateEnvironment } from "./config/env.js";
import { app } from "./app.js";

const port = Number(process.env.PORT ?? 4000);

validateEnvironment();
await connectDatabase(process.env.MONGODB_URI!);
app.listen(port, () => console.log(`Cloud Budget Guardian API listening on port ${port}`));
