import { initRenderer } from './renderer.js';
import { initPhysics } from './physics.js';
import { initGame } from './game.js';
import { initInput } from './input.js';
import { initSound } from './sound.js';
import Matter from 'matter-js';

const container = document.getElementById('game-container');

// Make Matter available globally for physics updates
window.Matter = Matter;

const app = await initRenderer(container);
const engine = initPhysics();
const sound = initSound();
const game = initGame(app, engine, sound);
initInput(app, game);

game.start();
