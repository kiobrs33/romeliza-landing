import * as migration_20261207_185624_inicial from './20261207_185624_inicial';

export const migrations = [
  {
    up: migration_20261207_185624_inicial.up,
    down: migration_20261207_185624_inicial.down,
    name: '20261207_185624_inicial'
  },
];
