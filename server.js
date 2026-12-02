
const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json({ limit: "20kb" }));

const PORT = process.env.PORT || 3000;
const PAIR_CODE = process.env.PAIR_CODE;

const pairedDevices = new Map();

app.get("/", (req, res) => {
  res.json({
    app: "Axiom V3 Server",
    status: "online"
  });
});

app.post("/api/pair", (req, res) => {
  const { deviceId, pairCode } = req.body;

  if (!deviceId || !pairCode) {
    return res.status(400).json({
      success: false,
      message: "Device ID and Pair Code required"
    });
  }

  if (!PAIR_CODE || pairCode !== PAIR_CODE) {
    return res.status(403).json({
      success: false,
      message: "Invalid pairing code"
    });
  }

  const token = crypto.randomBytes(32).toString("hex");

  pairedDevices.set(deviceId, {
    token,
    pairedAt: new Date().toISOString()
  });

  res.json({
    success: true,
    message: "Device paired",
    deviceId,
    token
  });
});

app.get("/api/status/:deviceId", (req, res) => {
  const device = pairedDevices.get(req.params.deviceId);

  if (!device) {
    return res.status(404).json({
      success: false,
      paired: false
    });
  }

  res.json({
    success: true,
    paired: true
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Axiom V3 server running on port ${PORT}`);
});
