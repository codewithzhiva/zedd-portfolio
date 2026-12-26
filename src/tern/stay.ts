import { weekday } from "../lib/days.ts";

export type RoomId = "low" | "gable" | "lamp";
export interface Room { id: RoomId; name: string; sleeps: number; week: number; weekend: number; line: string; about: string; has: string[] }

export const ROOMS: Room[] = [
  { id: "low", name: "The Low Room", sleeps: 2, week: 140, weekend: 175, line: "A round hatch in the floor, with the sea under it.", about: "The nearest you can sleep to the water without getting wet. Lift the hatch at high tide and it's an arm's length away.", has: ["Double bed", "Floor hatch", "Shower", "Wood stove"] },
  { id: "gable", name: "The Gable Room", sleeps: 3, week: 165, weekend: 205, line: "Under the roof, with a window the shape of it.", about: "Warm, wooden and the best place to be in the rain. There's a second bed tucked beneath the slope.", has: ["Double and single bed", "Deep bath", "Desk", "Window seat"] },
  { id: "lamp", name: "The Lamp Room", sleeps: 2, week: 210, weekend: 260, line: "Glass on three sides, and the old harbour light.", about: "It guided boats in for sixty years. Now it's a reading lamp, and you decide when it goes out.", has: ["King bed", "Three-way view", "Shower", "Private deck"] },
];

export const MIN_NIGHTS = 2, MAX_NIGHTS = 14;

/** Made-up availability: the same nights are always taken, so the demo behaves predictably. */
export function booked(room: RoomId, night: number): boolean {
  const n = night + { low: 0, gable: 4, lamp: 8 }[room], block = Math.floor(n / 11);
  return (block * 7 + 3) % 5 < 3 && n % 11 >= 6 && n % 11 <= 6 + (block % 4);
}

export const nights = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
const free = (room: RoomId, from: number, to: number) => !nights(from, to).some((n) => booked(room, n));

export const canArrive = (room: RoomId, day: number, now: number) => day >= now && free(room, day, day + MIN_NIGHTS);

export const canLeave = (room: RoomId, from: number, day: number) =>
  day >= from + MIN_NIGHTS && day <= from + MAX_NIGHTS && free(room, from, day);

export function price(room: Room, from: number, to: number): number {
  return nights(from, to).reduce((sum, n) => sum + ([5, 6].includes(weekday(n)) ? room.weekend : room.week), 0);
}
