import { getClassService } from '../../services/getClass.service.js';

export async function getClass(req, res) {
  const gymClass = await getClassService(req.params.id);
  res.status(200).json(gymClass);
}
