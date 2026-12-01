import express from "express";
import dotenv from "dotenv";
import path from "path";
import { connectDb } from "./config/db.js";
import router from "./routes/agent.route.js";
dotenv.config();

const port = process.env.PORT;
const app = express();

app.use(express.json());
app.use("/files", express.static(path.resolve("./uploads")));
app.use("/", router);

app.use((err, req, res, next) => {
   console.log(err);
   if (err.status) {
    return res.status(err.status).json(err.data);
   }

   return res.status(500).json({ message: `Agent Error ${err.message || err}` });
});

app.listen(port, () => {
    console.log(`Agent started at ${port}`);
    connectDb();
});
