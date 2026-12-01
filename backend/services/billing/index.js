import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./config/connectDb.js";
import router from "./routes/billing.route.js";
dotenv.config();

const port=process.env.PORT;

const app=express();
app.use(express.json());
app.use("/",router)

app.listen(port,()=>{
   console.log(`billing started at ${port}`);
   connectDb();
})