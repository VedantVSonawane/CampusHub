export const getAvatarUrl = (user, profile) => {
    if (user?.avatarUrl) return user.avatarUrl;

    // Check various name fields
    const name = profile?.fullName || user?.name || user?.email?.split('@')[0] || 'User';

    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&bold=true`;
};
