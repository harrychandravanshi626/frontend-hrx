export const normalizeUser = (data) => {
  if (!data) return null;
  return {
    _id: data._id,
    name: data.name,
    email: data.email,
    role: data.role,
    bio: data.bio || '',
    profileImage: data.profileImage || '',
  };
};
