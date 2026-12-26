process.on("uncaughtException", (err) => {
  console.log(err.name, err.message);
  console.log("uncaughtException , shutting down ....");

  process.exit(1);
});

const dotenv = require("dotenv");
const mongoose = require("mongoose");
dotenv.config();

const DB = process.env.DATABASE.replace(
  "<PASSWORD>",
  process.env.DATABASE_PASSWORD,
);

mongoose.connect(DB).then(() => {
  console.log("DB Connection Successful");
});

const app = require("./app");
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is running at port:${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.log(err.name, err.message);
  console.log("unhandled rejection , shutting down ....");
  server.close(() => {
    process.exit(1);
  });
});
