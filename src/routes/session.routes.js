const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const controller = require('../controllers/session.controller');
const { createSessionRules, joinSessionRules, sessionCodeRules, answerRules } = require('../validators/session.validator');

const router = Router();

router.post('/', requireUser('HOST'), createSessionRules, validate, controller.create);
router.post('/:joinCode/join', requireUser('PLAYER'), joinSessionRules, validate, controller.join);
router.post('/:joinCode/start', requireUser('HOST'), sessionCodeRules, validate, controller.start);
router.get('/:joinCode/questions/current', requireUser('PLAYER'), sessionCodeRules, validate, controller.currentQuestion);
router.post('/:joinCode/answers', requireUser('PLAYER'), answerRules, validate, controller.answer);
router.post('/:joinCode/close', requireUser('HOST'), sessionCodeRules, validate, controller.close);

module.exports = router;
