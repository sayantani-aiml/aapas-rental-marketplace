const prisma = require('../lib/prisma');

const OWNER_LIST_SELECT = {
  id: true,
  name: true,
  collegeOrArea: true,
};

const OWNER_DETAIL_SELECT = {
  id: true,
  name: true,
  collegeOrArea: true,
  phone: true,
};

function parseListingId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseNumber(value) {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return NaN;
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return NaN;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

async function getListings(req, res) {
  try {
    const { category, area, search } = req.query || {};
    const where = { isAvailable: true };

    if (isNonEmptyString(category)) {
      where.category = { equals: category.trim(), mode: 'insensitive' };
    }

    if (isNonEmptyString(area)) {
      where.area = { equals: area.trim(), mode: 'insensitive' };
    }

    if (isNonEmptyString(search)) {
      const term = search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }

    const listings = await prisma.listing.findMany({
      where,
      include: { owner: { select: OWNER_LIST_SELECT } },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(listings);
  } catch (err) {
    console.error('Get listings error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getListingById(req, res) {
  try {
    const id = parseListingId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid listing id' });
    }

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { owner: { select: OWNER_DETAIL_SELECT } },
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    return res.status(200).json(listing);
  } catch (err) {
    console.error('Get listing error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function createListing(req, res) {
  try {
    const { title, description, category, dailyRate, securityDeposit, area, imageUrl } = req.body || {};

    if (
      !isNonEmptyString(title) ||
      !isNonEmptyString(description) ||
      !isNonEmptyString(category) ||
      !isNonEmptyString(area) ||
      !isNonEmptyString(imageUrl)
    ) {
      return res.status(400).json({
        error: 'title, description, category, dailyRate, securityDeposit, area, and imageUrl are required',
      });
    }

    const parsedDailyRate = parseNumber(dailyRate);
    if (!Number.isFinite(parsedDailyRate) || parsedDailyRate <= 0) {
      return res.status(400).json({ error: 'dailyRate must be a positive number' });
    }

    const parsedSecurityDeposit = parseNumber(securityDeposit);
    if (!Number.isFinite(parsedSecurityDeposit) || parsedSecurityDeposit < 0) {
      return res.status(400).json({ error: 'securityDeposit must be a non-negative number' });
    }

    const listing = await prisma.listing.create({
      data: {
        ownerId: req.user.id,
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        dailyRate: parsedDailyRate,
        securityDeposit: parsedSecurityDeposit,
        area: area.trim(),
        imageUrl: imageUrl.trim(),
      },
      include: { owner: { select: OWNER_LIST_SELECT } },
    });

    return res.status(201).json(listing);
  } catch (err) {
    console.error('Create listing error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateListing(req, res) {
  try {
    const id = parseListingId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid listing id' });
    }

    const existing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (existing.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = req.body || {};
    const data = {};

    for (const field of ['title', 'description', 'category', 'area', 'imageUrl']) {
      if (hasOwn(body, field)) {
        if (!isNonEmptyString(body[field])) {
          return res.status(400).json({ error: `${field} must be a non-empty string` });
        }
        data[field] = body[field].trim();
      }
    }

    if (hasOwn(body, 'dailyRate')) {
      const parsedDailyRate = parseNumber(body.dailyRate);
      if (!Number.isFinite(parsedDailyRate) || parsedDailyRate <= 0) {
        return res.status(400).json({ error: 'dailyRate must be a positive number' });
      }
      data.dailyRate = parsedDailyRate;
    }

    if (hasOwn(body, 'securityDeposit')) {
      const parsedSecurityDeposit = parseNumber(body.securityDeposit);
      if (!Number.isFinite(parsedSecurityDeposit) || parsedSecurityDeposit < 0) {
        return res.status(400).json({ error: 'securityDeposit must be a non-negative number' });
      }
      data.securityDeposit = parsedSecurityDeposit;
    }

    if (hasOwn(body, 'isAvailable')) {
      if (typeof body.isAvailable !== 'boolean') {
        return res.status(400).json({ error: 'isAvailable must be a boolean' });
      }
      data.isAvailable = body.isAvailable;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const updated = await prisma.listing.update({
      where: { id },
      data,
      include: { owner: { select: OWNER_LIST_SELECT } },
    });

    return res.status(200).json(updated);
  } catch (err) {
    console.error('Update listing error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteListing(req, res) {
  try {
    const id = parseListingId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid listing id' });
    }

    const existing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (existing.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await prisma.listing.delete({ where: { id } });

    return res.status(200).json({ message: 'Listing deleted' });
  } catch (err) {
    console.error('Delete listing error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
};
