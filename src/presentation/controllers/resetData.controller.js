import { resetDataService } from '../../services/resetData.service.js';

export async function resetData(req, res) {
  await resetDataService();
  res.status(204).end();
}
