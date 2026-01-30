const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. Submit a join request
exports.submitRequest = async (req, res) => {
    try {
        const userId = req.user.id;
        const clubId = req.params.id;
        const { classDiv, school, skills } = req.body;

        // Check for existing pending request
        const existing = await prisma.membershipRequest.findFirst({
            where: {
                userId,
                clubId,
                status: 'PENDING'
            }
        });

        if (existing) {
            return res.status(400).json({ message: 'A membership request is already pending for this club.' });
        }

        const request = await prisma.membershipRequest.create({
            data: {
                userId,
                clubId,
                classDiv,
                school,
                skills,
                status: 'PENDING'
            }
        });

        res.status(201).json({ message: 'Join request submitted successfully', request });
    } catch (error) {
        console.error('Submit Request Error:', error);
        res.status(500).json({ message: 'Failed to submit join request' });
    }
};

// 2. Get pending requests for a club (President/Admin access)
exports.getClubRequests = async (req, res) => {
    try {
        const clubId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Security check: must be Admin or Club President
        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        if (userRole !== 'ADMIN' && club.presidentId !== userId) {
            return res.status(403).json({ message: 'Unauthorized. Only presidents or admins can view requests.' });
        }

        const requests = await prisma.membershipRequest.findMany({
            where: { clubId, status: 'PENDING' },
            include: {
                user: {
                    include: {
                        profile: true
                    }
                }
            }
        });

        res.status(200).json(requests);
    } catch (error) {
        console.error('Get Club Requests Error:', error);
        res.status(500).json({ message: 'Failed to fetch requests' });
    }
};

// 3. Handle (Approve/Reject) a request
exports.handleRequest = async (req, res) => {
    try {
        const { requestId, status } = req.body; // status must be APPROVED or REJECTED
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Use APPROVED or REJECTED.' });
        }

        const request = await prisma.membershipRequest.findUnique({
            where: { id: requestId },
            include: { club: true }
        });

        if (!request) return res.status(404).json({ message: 'Request not found' });

        // Security Check
        if (userRole !== 'ADMIN' && request.club.presidentId !== userId) {
            return res.status(403).json({ message: 'Unauthorized.' });
        }

        // Use transaction for atomic approval
        const result = await prisma.$transaction(async (tx) => {
            // 1. Update the request status
            const updated = await tx.membershipRequest.update({
                where: { id: requestId },
                data: { status }
            });

            // 2. If Approved, handle membership
            if (status === 'APPROVED') {
                // Check if user is ALREADY a member
                const existingMember = await tx.clubMember.findUnique({
                    where: {
                        clubId_userId: {
                            clubId: request.clubId,
                            userId: request.userId
                        }
                    }
                });

                if (!existingMember) {
                    await tx.clubMember.create({
                        data: {
                            clubId: request.clubId,
                            userId: request.userId,
                            role: 'Member'
                        }
                    });
                }
            }
            return updated;
        });

        res.status(200).json({
            message: `Request ${status.toLowerCase()} successfully`,
            request: result
        });

    } catch (error) {
        console.error('Handle Request Error:', error);
        res.status(500).json({ message: 'Failed to process request' });
    }
};
