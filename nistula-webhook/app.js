import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import webhookRouter from './src/routes/webhook.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/webhook', webhookRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error',
    detail: err.message
  });
});

app.listen(PORT, () => {
  console.log(`Nistula Webhook Server running on port ${PORT}`);
});

