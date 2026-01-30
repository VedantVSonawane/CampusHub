const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper to verify if a user has administrative control over a club
const checkClubAccess = async (user, clubId) => {
    if (!clubId) return null;
    const club = await prisma.club.findUnique({ where: { id: clubId } });
    if (!club) return null;

    const isAuthorized =
        user.role === 'ADMIN' ||
        user.role === 'SUPER_ADMIN' ||
        user.role === 'FACULTY' ||
        club.presidentId === user.id;

    return isAuthorized ? club : null;
};
exports.checkClubAccess = checkClubAccess;

// Get all clubs
exports.getAllClubs = async (req, res) => {
    try {
        const clubs = await prisma.club.findMany({
            include: {
                _count: {
                    select: { members: true, events: true }
                }
            }
        });

        res.status(200).json(clubs);
    } catch (error) {
        console.error('Get Clubs Error:', error);
        res.status(500).json({ message: 'Failed to fetch clubs' });
    }
};

// Get single club by ID
exports.getClubById = async (req, res) => {
    try {
        const { id } = req.params;
        const club = await prisma.club.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                email: true,
                                profile: true
                            }
                        }
                    }
                },
                events: true,
                gallery: true,
                _count: {
                    select: { members: true, events: true }
                }
            }
        });

        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        res.status(200).json(club);
    } catch (error) {
        console.error('Get Club By Id Error:', error);
        res.status(500).json({ message: 'Failed to fetch club details' });
    }
};

// Create a new club (Super Admin only)
exports.createClub = async (req, res) => {
    try {
        const { name, description, presidentEmail, facultyEmail, logoUrl } = req.body;

        const president = await prisma.user.findUnique({ where: { email: presidentEmail } });
        if (!president) return res.status(404).json({ message: `Student with email ${presidentEmail} not found.` });

        const faculty = await prisma.user.findUnique({ where: { email: facultyEmail } });
        if (!faculty) return res.status(404).json({ message: `Faculty with email ${facultyEmail} not found.` });

        const club = await prisma.club.create({
            data: {
                name,
                description,
                logoUrl,
                presidentId: president.id,
                facultyId: faculty.id,
                members: {
                    create: [
                        { userId: president.id, role: 'President' },
                        { userId: faculty.id, role: 'Faculty Advisor' }
                    ]
                }
            }
        });

        await prisma.user.update({
            where: { id: president.id },
            data: { role: 'CLUB_ADMIN' }
        });

        if (faculty.role === 'STUDENT') {
            await prisma.user.update({
                where: { id: faculty.id },
                data: { role: 'FACULTY' }
            });
        }

        res.status(201).json({ message: 'Club created successfully', club });
    } catch (error) {
        console.error('Create Club Error:', error);
        res.status(500).json({ message: 'Failed to create club' });
    }
};

// Update Member Role
exports.updateMemberRole = async (req, res) => {
    try {
        const { id: clubId, userId } = req.params;
        const { role } = req.body;

        const clubAccess = await checkClubAccess(req.user, clubId);
        if (!clubAccess) {
            return res.status(403).json({ message: 'Unauthorized: Access denied for member management.' });
        }

        await prisma.clubMember.update({
            where: { clubId_userId: { clubId, userId } },
            data: { role }
        });

        res.status(200).json({ message: 'Role updated successfully' });
    } catch (error) {
        console.error('Update Role Error:', error);
        res.status(500).json({ message: 'Failed to update role' });
    }
};

// Remove Member (Kick User)
exports.removeMember = async (req, res) => {
    try {
        const { id: clubId, userId } = req.params;
        const club = await prisma.club.findUnique({
            where: { id: clubId },
            include: {
                members: {
                    where: { userId: userId },
                    select: { role: true }
                }
            }
        });

        if (!club) return res.status(404).json({ message: 'Club not found' });

        const targetMember = club.members[0];
        if (!targetMember) return res.status(404).json({ message: 'Member record not found in this club.' });

        // Security check
        const isFaculty = req.user.role === 'FACULTY' || req.user.role === 'SUPER_ADMIN' || req.user.id === club.facultyId;
        const isPresident = req.user.id === club.presidentId;

        // Faculty can remove anyone. President can remove non-faculty/non-president members.
        const canRemove = isFaculty || (isPresident && targetMember.role !== 'Faculty Advisor' && targetMember.role !== 'President');

        if (!canRemove) {
            return res.status(403).json({ message: 'Unauthorized: Insufficient permissions to remove this member.' });
        }

        await prisma.clubMember.delete({
            where: { clubId_userId: { clubId, userId } }
        });

        res.status(200).json({ message: 'Member removed successfully' });
    } catch (error) {
        console.error('Remove Member Error:', error);
        res.status(500).json({ message: 'Failed to remove member' });
    }
};

// Update Club Details (Name, Description, Logo, Banner)
exports.updateClubDetails = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const { name, description, logoUrl, bannerUrl } = req.body;

        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        // Security Check per User Request
        const isAuthorized =
            req.user.role === 'SUPER_ADMIN' ||
            req.user.role === 'FACULTY' ||
            club.presidentId === req.user.id;

        if (!isAuthorized) {
            return res.status(403).json({ message: 'Unauthorized: You do not have permission to edit this club.' });
        }

        const updatedClub = await prisma.club.update({
            where: { id: clubId },
            data: {
                name: name || undefined,
                description: description || undefined,
                logoUrl: logoUrl || undefined,
                bannerUrl: bannerUrl || undefined
            }
        });

        res.status(200).json({ message: 'Club details updated successfully', club: updatedClub });
    } catch (error) {
        console.error('Update Club Details Error:', error);
        res.status(500).json({ message: 'Failed to update club details' });
    }
};

// Update Club Assets (Logo, Banner, Description, Gallery)
exports.updateClubAssets = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const { description, logoUrl, bannerUrl, galleryUrls } = req.body;

        const club = await checkClubAccess(req.user, clubId);
        if (!club) {
            return res.status(403).json({ message: 'Unauthorized: Access denied for this club.' });
        }

        await prisma.club.update({
            where: { id: clubId },
            data: {
                description,
                logoUrl,
                bannerUrl,
                gallery: galleryUrls ? {
                    deleteMany: {},
                    create: galleryUrls.map(url => ({ url }))
                } : undefined
            }
        });

        res.status(200).json({ message: 'Club assets updated successfully' });
    } catch (error) {
        console.error('Update Assets Error:', error);
        res.status(500).json({ message: 'Failed to update club assets' });
    }
};

// Assign Club President (Faculty or Super Admin only)
exports.assignPresident = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const { studentEmail } = req.body;

        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        // Security Check: Only ADMIN, FACULTY, or SUPER_ADMIN can assign/change the president
        if (!['ADMIN', 'FACULTY', 'SUPER_ADMIN'].includes(req.user.role) && req.user.id !== club.facultyId) {
            return res.status(403).json({ message: 'Access denied: Only Faculty supervisors or Admins can assign presidents' });
        }

        const student = await prisma.user.findUnique({ where: { email: studentEmail } });
        if (!student) {
            return res.status(404).json({ message: `Student with email ${studentEmail} not found.` });
        }

        // Update Club model
        await prisma.club.update({
            where: { id: clubId },
            data: { presidentId: student.id }
        });

        // Upsert into ClubMember table with "President" role
        await prisma.clubMember.upsert({
            where: { clubId_userId: { clubId, userId: student.id } },
            update: { role: 'President' },
            create: { clubId, userId: student.id, role: 'President' }
        });

        // Promote student to CLUB_ADMIN if they are a regular STUDENT
        if (student.role === 'STUDENT') {
            await prisma.user.update({
                where: { id: student.id },
                data: { role: 'CLUB_ADMIN' }
            });
        }

        res.status(200).json({ message: `Success: ${studentEmail} is now the President of ${club.name}` });
    } catch (error) {
        console.error('Assign President Error:', error);
        res.status(500).json({ message: 'Failed to assign president' });
    }
};

// Promote Member to President (Faculty or Super Admin only)
exports.promoteToPresident = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const { userId: newPresidentId } = req.body;

        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        // Security: ADMIN, FACULTY, or SUPER_ADMIN
        const isAuthorized = ['ADMIN', 'FACULTY', 'SUPER_ADMIN'].includes(req.user.role) || club.facultyId === req.user.id;
        if (!isAuthorized) {
            return res.status(403).json({ message: 'Unauthorized: Only faculty or admins can promote members.' });
        }

        const oldPresidentId = club.presidentId;

        await prisma.$transaction(async (tx) => {
            // Step A: Demote old president if they exist in ClubMember
            if (oldPresidentId) {
                try {
                    await tx.clubMember.update({
                        where: { clubId_userId: { clubId, userId: oldPresidentId } },
                        data: { role: 'Member' }
                    });
                } catch (e) {
                    // Ignore if old president was not a record in ClubMember (unlikely but safe)
                    console.log('Old president member record not found for demotion');
                }
            }

            // Step B: Update Club table
            await tx.club.update({
                where: { id: clubId },
                data: { presidentId: newPresidentId }
            });

            // Step C: Update/Upsert the new User's ClubMember entry to 'President'
            await tx.clubMember.upsert({
                where: { clubId_userId: { clubId, userId: newPresidentId } },
                update: { role: 'President' },
                create: { clubId, userId: newPresidentId, role: 'President' }
            });
        });

        res.status(200).json({ message: 'President promoted successfully' });
    } catch (error) {
        console.error('Promote to President Error:', error);
        res.status(500).json({ message: 'Failed to promote the selected member' });
    }
};

// Remove President (Faculty or Admin only)
exports.removePresident = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        // Security: ADMIN, FACULTY, or SUPER_ADMIN
        const isAuthorized = ['ADMIN', 'FACULTY', 'SUPER_ADMIN'].includes(req.user.role) || club.facultyId === req.user.id;
        if (!isAuthorized) {
            return res.status(403).json({ message: 'Unauthorized: Only faculty or admins can demote presidents.' });
        }

        const oldPresidentId = club.presidentId;

        await prisma.$transaction(async (tx) => {
            if (oldPresidentId) {
                await tx.clubMember.update({
                    where: { clubId_userId: { clubId, userId: oldPresidentId } },
                    data: { role: 'Member' }
                }).catch(() => null);
            }

            await tx.club.update({
                where: { id: clubId },
                data: { presidentId: null }
            });
        });

        res.status(200).json({ message: 'President demoted successfully' });
    } catch (error) {
        console.error('Remove President Error:', error);
        res.status(500).json({ message: 'Failed to demote president' });
    }
};

// Resign as President (President only)
exports.resignAsPresident = async (req, res) => {
    try {
        const { id: clubId } = req.params;
        const club = await prisma.club.findUnique({ where: { id: clubId } });
        if (!club) return res.status(404).json({ message: 'Club not found' });

        if (req.user.id !== club.presidentId) {
            return res.status(403).json({ message: 'Only the current president can resign.' });
        }

        await prisma.$transaction(async (tx) => {
            await tx.club.update({
                where: { id: clubId },
                data: { presidentId: null }
            });

            await tx.clubMember.update({
                where: { clubId_userId: { clubId, userId: req.user.id } },
                data: { role: 'Member' }
            }).catch(() => null);
        });

        res.status(200).json({ message: 'You have resigned as president' });
    } catch (error) {
        console.error('Resignation Error:', error);
        res.status(500).json({ message: 'Failed to process resignation' });
    }
};

// Delete Club
exports.deleteClub = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        await prisma.club.delete({ where: { id } });
        res.status(200).json({ message: 'Club deleted' });
    } catch (error) {
        console.error('Delete Club Error:', error);
        res.status(500).json({ message: 'Failed to delete club' });
    }
};
