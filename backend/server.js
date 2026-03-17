require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/file", require("./routes/file"));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// WebRTC signaling
io.on("connection", (socket) => {
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit("peer-joined");
  });

  socket.on("signal", ({ roomId, data }) => {
    socket.to(roomId).emit("signal", data);
  });

  socket.on("disconnect", () => {
    // peer disconnected — frontend handles fallback
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => server.listen(process.env.PORT || 5000, () => console.log("Server running")))
  .catch(console.error);
