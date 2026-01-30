const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const profile = await prisma.profile.findUnique({
            where: { userId },
        });

        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        res.status(200).json(profile);
    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({ message: 'Failed to fetch profile' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { fullName, major, bio } = req.body;

        const updatedProfile = await prisma.profile.update({
            where: { userId },
            data: {
                fullName,
                major,
                bio,
            },
        });

        res.status(200).json(updatedProfile);
    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
};
