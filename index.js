import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import router from './app/routes/routes.js';
import Database from './app/config/database.js';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';


// Database connection
Database();

const app = express();
app.use(bodyParser.json(process.env.COOKIE_SECRET));
app.use('/uploads', express.static(path.join(import.meta.dirname, 'uploads')));
app.use(cors());
const port = process.env.PORT || 5000;

app.use(express.json());
app.use("/api", router);
app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.listen(port, () => console.log(`Server running on port ${port}`));
