import { v4 as uuidv4 } from 'uuid';

export const getDeviceId = () => {
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
};

export const getVotedCategories = () => {
  try {
    return JSON.parse(localStorage.getItem('votedCategories') || '[]');
  } catch {
    return [];
  }
};

export const markVoted = (category) => {
  const voted = getVotedCategories();
  if (!voted.includes(category)) {
    voted.push(category);
    localStorage.setItem('votedCategories', JSON.stringify(voted));
  }
};

export const clearVoteHistory = () => {
  localStorage.removeItem('votedCategories');
};
