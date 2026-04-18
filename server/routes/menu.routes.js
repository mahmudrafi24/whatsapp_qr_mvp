const router = require('express').Router();
const {
  uploadMenu,
  getMenus,
  updateMenu,
  deleteMenu,
} = require('../controllers/menu.controller');
const auth = require('../middleware/auth.middleware');
const ownership = require('../middleware/ownership.middleware');
const upload = require('../services/upload.service');

router.post(
  '/restaurants/:id/menus',
  auth,
  ownership,
  upload.single('file'),
  uploadMenu
);

router.get('/restaurants/:id/menus', auth, ownership, getMenus);

router.patch('/menus/:menuId', auth, updateMenu);

router.delete('/menus/:menuId', auth, deleteMenu);

module.exports = router;
