import { invoke } from '@tauri-apps/api/core';

export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
}

export const updateUserProfile = async (userId: number, userData: Partial<User>): Promise<User> => {
  try {
    const { username, email, password } = userData;
    const updatedUser = await invoke('update_user_profile', { id: userId, username, email, password });
    return updatedUser as User;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (userId: number): Promise<User> => {
  try {
    const user = await invoke('get_user_profile', { id: userId });
    return user as User;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};
