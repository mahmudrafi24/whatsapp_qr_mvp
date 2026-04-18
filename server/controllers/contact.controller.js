const Contact = require('../models/Contact');

/**
 * GET /api/restaurants/:id/contacts
 * List contacts for a restaurant with pagination.
 */
async function getContacts(req, res, next) {
  try {
    const restaurantId = req.params.id;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [contacts, total] = await Promise.all([
      Contact.find({ restaurant: restaurantId })
        .sort({ lastVisit: -1 })
        .skip(skip)
        .limit(limit),
      Contact.countDocuments({ restaurant: restaurantId }),
    ]);

    res.json({
      contacts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/restaurants/:id/contacts/export
 * Export all subscribed contacts as a CSV file.
 */
async function exportContacts(req, res, next) {
  try {
    const restaurantId = req.params.id;

    const contacts = await Contact.find({
      restaurant: restaurantId,
      isSubscribed: true,
    }).sort({ firstVisit: -1 });

    const header = 'phone,firstVisit,lastVisit,visitCount';
    const rows = contacts.map((c) => {
      const firstVisit = c.firstVisit ? c.firstVisit.toISOString() : '';
      const lastVisit = c.lastVisit ? c.lastVisit.toISOString() : '';
      return `${c.phone},${firstVisit},${lastVisit},${c.visitCount}`;
    });

    const csv = [header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="contacts.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/contacts/:contactId/unsubscribe
 * Unsubscribe a contact.
 */
async function unsubscribeContact(req, res, next) {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.contactId,
      {
        $set: {
          isSubscribed: false,
          unsubscribedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found.' });
    }

    res.json({ message: 'Contact unsubscribed.', contact });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getContacts,
  exportContacts,
  unsubscribeContact,
};
