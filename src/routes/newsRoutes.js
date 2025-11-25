import express from 'express';
import * as newsController from '../controllers/newsController.js';

const router = express.Router();

router.get('/clusters', newsController.getClusters);
router.get('/clusters/:id', newsController.getClusterDetails);

export default router;
