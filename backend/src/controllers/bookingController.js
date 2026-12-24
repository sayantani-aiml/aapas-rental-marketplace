const prisma = require('../lib/prisma');
const { sendBookingNotificationEmail } = require('../services/emailService');

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const VALID_STATUSES = new Set([
  'PENDING',
  'APPROVED',
  'ACTIVE',
  'RETURNED',
  'REJECTED',
  'CANCELLED',
]);

const OWNER_TRANSITIONS = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['ACTIVE'],
  ACTIVE: ['RETURNED'],
};

const BORROWER_TRANSITIONS = {
  PENDING: ['CANCELLED'],
};

const USER_CONTACT_SELECT = {
  id: true,
  name: true,
  collegeOrArea: true,
  phone: true,
};

const USER_EMAIL_SELECT = {
  ...USER_CONTACT_SELECT,
  email: true,
};

function sanitizeBookingForResponse(booking) {
  const { borrower, listing, ...rest } = booking;
  const cleanBorrower = borrower
    ? {
        id: borrower.id,
        name: borrower.name,
        collegeOrArea: borrower.collegeOrArea,
        phone: borrower.phone,
      }
    : undefined;
  const cleanOwner = listing?.owner
    ? {
        id: listing.owner.id,
        name: listing.owner.name,
        collegeOrArea: listing.owner.collegeOrArea,
        phone: listing.owner.phone,
      }
    : undefined;

  return {
    ...rest,
    ...(listing
      ? {
          listing: {
            ...listing,
            ...(cleanOwner ? { owner: cleanOwner } : {}),
          },
        }
      : {}),
    ...(cleanBorrower ? { borrower: cleanBorrower } : {}),
  };
}

function dispatchBookingEmails(booking, eventType) {
  const owner = booking?.listing?.owner;
  const borrower = booking?.borrower;
  const listing = booking?.listing;
  if (!listing) return;

  const base = {
    eventType,
    listingTitle: listing.title,
    area: listing.area,
    startDate: booking.startDate,
    endDate: booking.endDate,
    dailyRate: listing.dailyRate,
    totalPrice: booking.totalPrice,
    securityDeposit: listing.securityDeposit,
    status: booking.status,
  };

  setImmediate(() => {
    if (owner?.email) {
      sendBookingNotificationEmail(owner.email, {
        ...base,
        recipientName: owner.name,
        recipientRole: 'owner',
        counterpartyName: borrower?.name,
        counterpartyPhone: borrower?.phone,
      }).catch((err) => {
        console.error('[Email] Owner booking notification failed:', err.message);
      });
    }

    if (borrower?.email) {
      sendBookingNotificationEmail(borrower.email, {
        ...base,
        recipientName: borrower.name,
        recipientRole: 'borrower',
        counterpartyName: owner?.name,
        counterpartyPhone: owner?.phone,
      }).catch((err) => {
        console.error('[Email] Borrower booking notification failed:', err.message);
      });
    }
  });
}

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const num = Number(value);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  return null;
}

function parseDate(value) {
  if (typeof value !== 'string' && !(value instanceof Date)) {
    return null;
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function hasOverlappingBooking(listingId, startDate, endDate, excludeBookingId) {
  const where = {
    listingId,
    status: { in: ['APPROVED', 'ACTIVE'] },
    startDate: { lt: endDate },
    endDate: { gt: startDate },
  };

  if (excludeBookingId !== undefined) {
    where.id = { not: excludeBookingId };
  }

  const conflict = await prisma.booking.findFirst({
    where,
    select: { id: true },
  });

  return Boolean(conflict);
}

async function createBooking(req, res) {
  try {
    const { listingId, startDate, endDate } = req.body || {};

    const parsedListingId = parsePositiveInt(listingId);
    if (!parsedListingId) {
      return res.status(400).json({ error: 'A valid listingId is required' });
    }

    const parsedStartDate = parseDate(startDate);
    const parsedEndDate = parseDate(endDate);
    if (!parsedStartDate || !parsedEndDate) {
      return res.status(400).json({ error: 'Valid startDate and endDate are required' });
    }

    if (parsedEndDate.getTime() <= parsedStartDate.getTime()) {
      return res.status(400).json({ error: 'endDate must be after startDate' });
    }

    const listing = await prisma.listing.findUnique({
      where: { id: parsedListingId },
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (!listing.isAvailable) {
      return res.status(400).json({ error: 'Listing is not available for booking' });
    }

    if (listing.ownerId === req.user.id) {
      return res.status(400).json({ error: 'You cannot book your own listing' });
    }

    const overlaps = await hasOverlappingBooking(
      parsedListingId,
      parsedStartDate,
      parsedEndDate
    );
    if (overlaps) {
      return res.status(409).json({ error: 'Dates overlap with an existing booking' });
    }

    const days = Math.ceil((parsedEndDate.getTime() - parsedStartDate.getTime()) / MS_PER_DAY);
    const totalPrice = days * listing.dailyRate;

    const booking = await prisma.booking.create({
      data: {
        listingId: parsedListingId,
        borrowerId: req.user.id,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        totalPrice,
        status: 'PENDING',
      },
      include: {
        listing: {
          include: { owner: { select: USER_EMAIL_SELECT } },
        },
        borrower: { select: USER_EMAIL_SELECT },
      },
    });

    dispatchBookingEmails(booking, 'CREATED');

    return res.status(201).json(sanitizeBookingForResponse(booking));
  } catch (err) {
    console.error('Create booking error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const bookingId = parsePositiveInt(req.params.id);
    if (!bookingId) {
      return res.status(400).json({ error: 'Invalid booking id' });
    }

    const { status: nextStatus } = req.body || {};
    if (typeof nextStatus !== 'string' || !VALID_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: 'Invalid booking status' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: true },
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const isOwner = booking.listing.ownerId === req.user.id;
    const isBorrower = booking.borrowerId === req.user.id;

    if (!isOwner && !isBorrower) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const allowedByOwner =
      Array.isArray(OWNER_TRANSITIONS[booking.status]) &&
      OWNER_TRANSITIONS[booking.status].includes(nextStatus);
    const allowedByBorrower =
      Array.isArray(BORROWER_TRANSITIONS[booking.status]) &&
      BORROWER_TRANSITIONS[booking.status].includes(nextStatus);

    if (!allowedByOwner && !allowedByBorrower) {
      return res.status(400).json({
        error: `Invalid status transition from ${booking.status} to ${nextStatus}`,
      });
    }

    if ((allowedByOwner && !isOwner) || (allowedByBorrower && !isBorrower)) {
      return res.status(403).json({ error: 'You are not authorized for this status transition' });
    }

    if (booking.status === 'PENDING' && nextStatus === 'APPROVED') {
      const overlaps = await hasOverlappingBooking(
        booking.listingId,
        booking.startDate,
        booking.endDate,
        booking.id
      );
      if (overlaps) {
        return res.status(409).json({ error: 'Dates overlap with an existing booking' });
      }
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: nextStatus },
      include: {
        listing: {
          include: { owner: { select: USER_EMAIL_SELECT } },
        },
        borrower: { select: USER_EMAIL_SELECT },
      },
    });

    dispatchBookingEmails(updated, 'STATUS_UPDATED');

    return res.status(200).json(sanitizeBookingForResponse(updated));
  } catch (err) {
    console.error('Update booking status error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getMyBookings(req, res) {
  try {
    const [borrowing, lending] = await Promise.all([
      prisma.booking.findMany({
        where: { borrowerId: req.user.id },
        include: {
          listing: {
            include: { owner: { select: USER_CONTACT_SELECT } },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.booking.findMany({
        where: { listing: { ownerId: req.user.id } },
        include: {
          listing: true,
          borrower: { select: USER_CONTACT_SELECT },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return res.status(200).json({ borrowing, lending });
  } catch (err) {
    console.error('Get my bookings error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  createBooking,
  updateBookingStatus,
  getMyBookings,
};
