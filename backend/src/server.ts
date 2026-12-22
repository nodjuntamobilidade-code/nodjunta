
import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();

const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Bem-vindo ao servidor NÔDJUNTA MOBILIDADE",
    slogan: "Juntos chegamos mais longe."
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "online",
    service: "NÔDJUNTA MOBILIDADE API",
    city: "Bissau",
    country: "Guiné-Bissau",
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NÔDJUNTA API a funcionar na porta ${PORT}`);
});
