import { z } from "zod";
import { t } from "../i18n";
import { readItem, writeItem } from "../session/sessionStorage";

/**
 * The avatar in "Můj profil": an emblem and a colour, some unlocked by badges, which gives
 * badges a use. A few emblems are the author's quiet easter egg, so names show only on hover.
 */
export type Unlock = { kind: "free" } | { kind: "badge"; badgeId: string } | { kind: "badgeCount"; count: number };

export type Station = { id: string; unlock: Unlock; secret?: boolean };
export type AvatarColor = { id: string; gradient: string; unlock: Unlock };

const free: Unlock = { kind: "free" };

export const stations: Station[] = [
  { id: "dolphin", unlock: free },
  { id: "falcon", unlock: free },
  { id: "cat", unlock: free },
  {
    id: "octopus",
    secret: true,
    unlock: { kind: "badge", badgeId: "big-leap" },
  },
  { id: "monstera", unlock: free },
  { id: "paper-clip", unlock: free },
  // Mastery icons: each unlocked by mastering one of the skills Role Lab evaluates.
  { id: "anchor", unlock: { kind: "badge", badgeId: "master-verification" } },
  { id: "pointy-hat", unlock: { kind: "badge", badgeId: "master-framing" } },
  { id: "chess-knight", unlock: { kind: "badge", badgeId: "master-judgment" } },
  { id: "over-infinity", unlock: { kind: "badge", badgeId: "master-iteration" } },
  { id: "yin-yang", unlock: { kind: "badge", badgeId: "all-round" } },
  {
    id: "viking-helmet",
    unlock: { kind: "badge", badgeId: "on-recommendation" },
  },
  { id: "drakkar", unlock: free },
  { id: "ufo", unlock: free },
  { id: "astronaut-helmet", unlock: free },
  // Ancient Egypt and a ring between the stars: a quiet nod to a favourite sci-fi series,
  // using only shared mythology and a generic gate, nothing from the series itself.
  { id: "cobra", unlock: { kind: "badge", badgeId: "detective-both-roles" } },
  { id: "eye-of-horus", unlock: { kind: "badge", badgeId: "seven-days" } },
  { id: "gate", unlock: { kind: "badgeCount", count: 20 } },
];

export const avatarColors: AvatarColor[] = [
  { id: "deep-space", gradient: "linear-gradient(135deg, #8a5cf6, #5b6cff)", unlock: free },
  { id: "nebula", gradient: "linear-gradient(135deg, #ff7a45, #e5489b)", unlock: free },
  { id: "aurora", gradient: "linear-gradient(135deg, #1d9e75, #22c1c3)", unlock: free },
  { id: "ocean", gradient: "linear-gradient(135deg, #1d4a9e, #3d7bff)", unlock: free },
  { id: "solar-wind", gradient: "linear-gradient(135deg, #f59e0b, #ef4444)", unlock: free },
  { id: "gold-dust", gradient: "linear-gradient(135deg, #d9a521, #8a5a00)", unlock: { kind: "badgeCount", count: 10 } },
];

// The names of the emblems and colours in the language of the page.
export const stationName = (id: string) => t().avatar.stations[id];
export const colorName = (id: string) => t().avatar.colors[id];

export function isUnlocked(unlock: Unlock, earnedBadgeIds: Set<string>): boolean {
  if (unlock.kind === "free") return true;
  if (unlock.kind === "badge") return earnedBadgeIds.has(unlock.badgeId);
  return earnedBadgeIds.size >= unlock.count;
}

export function unlockHint(unlock: Unlock): string {
  if (unlock.kind === "free") return "";
  if (unlock.kind === "badge") return t().avatar.hints[unlock.badgeId];
  return unlock.count >= 20 ? t().avatar.allBadgesHint(20) : t().avatar.badgeCountHint(unlock.count);
}

export const Avatar = z.object({
  station: z.string(),
  color: z.string(),
  nickname: z.string().max(24),
});
export type Avatar = z.infer<typeof Avatar>;

export const defaultAvatar: Avatar = { station: "dolphin", color: "deep-space", nickname: "" };

const avatarKey = "role-lab:avatar";
// The header shows the avatar too; it listens for this event to follow changes in the profile.
export const avatarChangedEvent = "role-lab:avatar-changed";

/** The saved avatar. Unknown or locked choices fall back, so a broken value never shows. */
export function loadAvatar(earnedBadgeIds: Set<string>): Avatar {
  let saved: Avatar = defaultAvatar;
  try {
    const parsed = Avatar.safeParse(JSON.parse(readItem(avatarKey) ?? "null"));
    if (parsed.success) saved = parsed.data;
  } catch {
    // Unreadable value: keep the default.
  }
  const station = stations.find((item) => item.id === saved.station);
  const color = avatarColors.find((item) => item.id === saved.color);
  return {
    station: station && isUnlocked(station.unlock, earnedBadgeIds) ? station.id : defaultAvatar.station,
    color: color && isUnlocked(color.unlock, earnedBadgeIds) ? color.id : defaultAvatar.color,
    nickname: saved.nickname,
  };
}

export function saveAvatar(avatar: Avatar): void {
  writeItem(avatarKey, JSON.stringify({ ...avatar, nickname: avatar.nickname.slice(0, 24) }));
  window.dispatchEvent(new Event(avatarChangedEvent));
}
