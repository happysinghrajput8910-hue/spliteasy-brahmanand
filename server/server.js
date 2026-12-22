
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
const expenseRoutes = require("./routes/expenseRoutes");
app.use("/api/expenses", expenseRoutes);

const personRoutes = require("./routes/personRoutes");
app.use("/api/people", personRoutes);

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const groupRoutes = require("./routes/groupRoutes");
app.use("/api/groups", groupRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to SplitEasy Backend!");
});

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "SplitEasy Backend is working successfully!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`SplitEasy server running on port ${PORT}`);
    });
};

startServer();
