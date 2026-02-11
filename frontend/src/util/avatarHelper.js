// src/utils/avatarHelper.js

// 1. The Master Map: Key (Database) -> Value (UI)
export const AVATAR_MAP = {
    // Professional
    'DEV_MALE': '👨‍💻',
    'DEV_FEMALE': '👩‍💻',
    'BOSS_MALE': '🤵',
    'BOSS_FEMALE': '👩‍💼',
    
    // Fun / Animals
    'CAT': '🐱',
    'DOG': '🐶',
    'LION': '🦁',
    'FOX': '🦊',
    'PANDA': '🐼',
    'BEAR': '🐻',
    'RABBIT': '🐰',
    'KOALA': '🐨',
    
    // Fantasy / Cool
    'HERO_MALE': '🦸‍♂️',
    'HERO_FEMALE': '🦸‍♀️',
    'ROBOT': '🤖',
    'GHOST': '👻',
    'ALIEN': '👽',
    'SKULL': '💀',
    
    // Random
    'POOP': '💩',
    'MONKEY': '🙈',
    'UNICORN': '🦄',
    'DRAGON': '🐲'
};

/**
 * Helper to get the display icon from a stored key.
 * Usage: getAvatar('CAT') -> returns '🐱'
 * Usage: getAvatar('INVALID_KEY') -> returns null (or default)
 */
export const getAvatar = (avatarKey) => {
    return AVATAR_MAP[avatarKey] || null;
};

/**
 * Helper to get a default initial if avatar is missing
 */
export const getAvatarOrInitials = (avatarKey, name) => {
    const icon = AVATAR_MAP[avatarKey];
    if (icon) return icon;
    return name ? name.charAt(0).toUpperCase() : '?';
};