/** What scenes share, kept apart from the engine so card drawings load without scrolling code. */
export type Ctx = CanvasRenderingContext2D;
export interface Portal { x: number; y: number; s: number; r: number; square?: boolean }
/** f runs from -1 (tiny, inside its parent) through 0 (full frame) to 1 (left behind). */
/** A round clickable spot in a scene, in scene units. */
export interface Spot { x: number; y: number; r: number; href: string; label: string }
export interface Scene { bg: string; portal: Portal; draw(c: Ctx, f: number, t: number): void; spots?(t: number): Spot[] }
export interface Flight { i: number; f: number; t: number; dt: number; speed: number }
/** air shrinks every scene a little, for margin around the edges; 1 is none. drop moves scenes down, away from the menu. raise lifts one scene, to clear a tall card. */
export interface World { font: string; scenes: Scene[]; loop?: boolean; air?(): number; drop?: number; raise?(i: number): number; ready?(): Promise<unknown>; overlay?(c: Ctx, flight: Flight): void }

export const TAU = Math.PI * 2;
export let displayFont = '';
export const setDisplayFont = (f: string) => { displayFont = f; };
/** Half the screen's width and height, in scene units. bare leaves out the pieces floating at the sides, for scenes with text beside them. */
export const view = { w: 0.85, h: 0.53, bare: false };
