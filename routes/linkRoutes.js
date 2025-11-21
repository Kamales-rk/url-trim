const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/linkController');

router.get('/', ctrl.listLinks);

router.post('/', ctrl.createLink);

router.delete('/:code', ctrl.deleteLink);

module.exports = router;
