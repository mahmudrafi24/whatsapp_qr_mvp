const Menu = require('../models/Menu');

/**
 * POST /api/restaurants/:id/menus
 * Upload / create a new menu for a restaurant.
 */
async function uploadMenu(req, res, next) {
  try {
    const restaurantId = req.params.id;
    const { type, isActive } = req.body;

    const fileUrl = req.file ? req.file.path : req.body.fileUrl;

    if (!fileUrl) {
      return res.status(400).json({ message: 'File or fileUrl is required.' });
    }

    // If this menu should be active, deactivate all other menus first
    if (isActive === true || isActive === 'true') {
      await Menu.updateMany(
        { restaurant: restaurantId, isActive: true },
        { $set: { isActive: false } }
      );
    }

    const menu = await Menu.create({
      restaurant: restaurantId,
      type: type || 'pdf',
      fileUrl,
      isActive: isActive === true || isActive === 'true',
    });

    res.status(201).json({ menu });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants/:id/menus
 * List menus for a restaurant.
 */
async function getMenus(req, res, next) {
  try {
    const menus = await Menu.find({ restaurant: req.params.id }).sort({ createdAt: -1 });
    res.json({ menus });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/menus/:menuId
 * Update menu fields.
 */
async function updateMenu(req, res, next) {
  try {
    const { menuId } = req.params;
    const allowedFields = ['type', 'fileUrl', 'isActive'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // If activating this menu, deactivate others in the same restaurant
    if (updates.isActive === true || updates.isActive === 'true') {
      const menu = await Menu.findById(menuId);
      if (menu) {
        await Menu.updateMany(
          { restaurant: menu.restaurant, _id: { $ne: menuId }, isActive: true },
          { $set: { isActive: false } }
        );
      }
    }

    const menu = await Menu.findByIdAndUpdate(
      menuId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!menu) {
      return res.status(404).json({ message: 'Menu not found.' });
    }

    res.json({ menu });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/menus/:menuId
 * Delete a menu.
 */
async function deleteMenu(req, res, next) {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.menuId);

    if (!menu) {
      return res.status(404).json({ message: 'Menu not found.' });
    }

    res.json({ message: 'Menu deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadMenu,
  getMenus,
  updateMenu,
  deleteMenu,
};
