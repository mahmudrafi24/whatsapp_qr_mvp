const router = require('express').Router();
const {
  getContacts,
  exportContacts,
  unsubscribeContact,
} = require('../controllers/contact.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');

router.get('/restaurants/:id/contacts', auth, ownership, getContacts);
router.get('/restaurants/:id/contacts/export', auth, ownership, exportContacts);
router.patch('/contacts/:contactId/unsubscribe', auth, unsubscribeContact);

module.exports = router;
