import { createServer } from 'node:http';
import { handleApiRequest } from './routes/fenceRoutes';

const PORT = Number(process.env.PORT ?? 3001);

const server = createServer((req, res) => {
  void handleApiRequest(req, res);
});

server.listen(PORT, () => {
  console.log(`FarmFence backend listening on http://localhost:${PORT}`);
});
