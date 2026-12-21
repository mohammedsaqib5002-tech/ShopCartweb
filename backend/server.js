
const dns = require("dns");
dns.setServers(["8.8.8.8"]);

require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

<<<<<<< HEAD
const allowedOrigins = [
  "http://localhost:5173",
  "https://shop-cartweb-6hmd-35n47hnjb-mohammedsaqib5002-1985s-projects.vercel.app",
  "https://shop-cartweb-lswz7keqy-mohammedsaqib5002-1985s-projects.vercel.app"
];

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());
app.use((req, res, next) => {
  console.log("REQUEST RECIEVED:", req.method, req.url);
  next();
});

app.get("/", (req, res) => {
  res.send("ShopKart Backend is Running!");
});

app.use("/api/auth", authRoutes);
=======
console.log("JWT Secret loaded:", Boolean(process.env.JWT_SECRET));
>>>>>>> 4bdb427 (Complete ShopCartWeb e-commerce backend)

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
<<<<<<< HEAD
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
}

startServer();
=======
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
>>>>>>> 4bdb427 (Complete ShopCartWeb e-commerce backend)
