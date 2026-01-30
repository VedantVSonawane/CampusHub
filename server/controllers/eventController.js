const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { checkClubAccess } = require('./clubController');

exports.createEvent = async (req, res) => {
    try {
        const { title, description, date, capacity, clubId } = req.body;
        const creatorId = req.user.id;

        // If creating for a club, verify access
        if (clubId) {
            const hasAccess = await checkClubAccess(req.user, clubId);
            if (!hasAccess) {
                return res.status(403).json({ message: 'Unauthorized: You do not have permission to create events for this club.' });
            }
        }

        // Create event
        const event = await prisma.event.create({
            data: {
                title,
                description,
                date: new Date(date), // Ensure valid DateTime
                capacity: parseInt(capacity),
                creatorId,
                clubId: clubId || null,
                imageUrl: req.body.imageUrl || null,
                category: req.body.category || 'General',
                location: req.body.location || 'TBD',
            },
        });

        res.status(201).json(event);
    } catch (error) {
        console.error('Create Event Error:', error);
        res.status(500).json({ message: 'Failed to create event' });
    }
};

exports.getAllEvents = async (req, res) => {
    try {
        const { category, clubId } = req.query;

        const whereClause = {};
        if (category) whereClause.category = category;
        if (clubId) whereClause.clubId = clubId;

        const events = await prisma.event.findMany({
            where: whereClause,
            include: {
                _count: {
                    select: { rsvps: true },
                },
                creator: {
                    select: { email: true, role: true } // Optional: showing creator info
                }
            },
            orderBy: {
                date: 'asc',
            },
        });

        res.status(200).json(events);
    } catch (error) {
        console.error('Get Events Error:', error);
        res.status(500).json({ message: 'Failed to fetch events' });
    }
};

exports.rsvpEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        // 1. Check if User already RSVP'd (any status)
        const existingRsvp = await prisma.rsvp.findUnique({
            where: {
                userId_eventId: { userId, eventId },
            },
        });

        if (existingRsvp) {
            return res.status(400).json({ message: 'Already joined' });
        }

        // 2. Get Event & Count only CONFIRMED RSVPs
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: {
                rsvps: {
                    where: { status: 'CONFIRMED' }
                }
            }
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const confirmedCount = event.rsvps.length;
        let status = 'CONFIRMED';
        let message = 'You are in!';

        // 3. Logic Branch
        if (confirmedCount >= event.capacity) {
            status = 'WAITLIST';
            message = 'Event full. You are on the waitlist.';
        }

        // 4. Create RSVP
        await prisma.rsvp.create({
            data: {
                userId,
                eventId,
                status
            },
        });

        res.status(201).json({ message, status });

    } catch (error) {
        console.error('RSVP Error:', error);
        res.status(500).json({ message: 'Failed to RSVP' });
    }
};

exports.cancelRsvp = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        // 1. Find the user's RSVP
        const rsvp = await prisma.rsvp.findUnique({
            where: {
                userId_eventId: { userId, eventId },
            },
        });

        if (!rsvp) {
            return res.status(404).json({ message: 'RSVP not found' });
        }

        const wasConfirmed = rsvp.status === 'CONFIRMED';

        // 2. Delete the RSVP
        await prisma.rsvp.delete({
            where: {
                userId_eventId: { userId, eventId },
            },
        });

        // 3. Auto-Promotion Logic
        if (wasConfirmed) {
            const nextInLine = await prisma.rsvp.findFirst({
                where: {
                    eventId,
                    status: 'WAITLIST',
                },
                orderBy: {
                    createdAt: 'asc', // Oldest first
                },
            });

            if (nextInLine) {
                await prisma.rsvp.update({
                    where: { id: nextInLine.id },
                    data: { status: 'CONFIRMED' },
                });
                console.log(`Promoted user ${nextInLine.userId} from waitlist for event ${eventId}`);
            }
        }

        res.status(200).json({ message: 'RSVP Cancelled' });
    } catch (error) {
        console.error('Cancel RSVP Error:', error);
        res.status(500).json({ message: 'Failed to cancel RSVP' });
    }
};

exports.getMyEvents = async (req, res) => {
    try {
        const userId = req.user.id;

        const rsvps = await prisma.rsvp.findMany({
            where: { userId },
            include: {
                event: {
                    include: {
                        _count: {
                            select: { rsvps: true }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const events = rsvps.map(rsvp => ({
            ...rsvp.event,
            myRsvpStatus: rsvp.status
        }));

        res.status(200).json(events);
    } catch (error) {
        console.error('Get My Events Error:', error);
        res.status(500).json({ message: 'Failed to fetch your events' });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;

        // Security check: redundant but good practice
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Only admins can delete events' });
        }

        await prisma.event.delete({
            where: { id },
        });

        res.status(200).json({ message: 'Event Deleted' });
    } catch (error) {
        console.error('Delete Event Error:', error);
        res.status(500).json({ message: 'Failed to delete event' });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, date, location, capacity, imageUrl, category } = req.body;

        let event = await prisma.event.findUnique({ where: { id } });
        if (!event) return res.status(404).json({ message: 'Event not found' });

        // Security check: Check if user has access to the club this event belongs to
        if (event.clubId) {
            const hasAccess = await checkClubAccess(req.user, event.clubId);
            if (!hasAccess && event.creatorId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
                return res.status(403).json({ message: 'Unauthorized: Access denied for this club event.' });
            }
        } else {
            // Shared logic for non-club events or fallback
            if (event.creatorId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
                return res.status(403).json({ message: 'Unauthorized' });
            }
        }

        const updatedEvent = await prisma.event.update({
            where: { id },
            data: {
                title,
                description,
                date: date ? new Date(date) : undefined,
                location,
                capacity: capacity ? parseInt(capacity) : undefined,
                imageUrl,
                category
            }
        });

        res.status(200).json(updatedEvent);
    } catch (error) {
        console.error('Update Event Error:', error);
        res.status(500).json({ message: 'Failed to update event' });
    }
};
