import { ValidateCreateClass } from '../validators/createClass.validator.js';
import { createClassService } from '../../services/createClass.service.js';

export async function createClass(req, res) {
  new ValidateCreateClass(req.body);
  const { id, name, capacity, starts_at } = req.body;

  const gymClass = await createClassService({ id, name, capacity, startsAt: starts_at });
  res.status(201).json(gymClass);
}
