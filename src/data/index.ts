import type { Program } from '../types.ts';
import { child } from './child.ts';
import { senior } from './senior.ts';
import { living } from './living.ts';
import { disability } from './disability.ts';
import { youth } from './youth.ts';
import { work } from './work.ts';
import { health } from './health.ts';
export const programs: Program[] = [...child, ...senior, ...living, ...disability, ...youth, ...work, ...health];
