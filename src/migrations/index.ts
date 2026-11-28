import * as migration_20261126_093919_initial from './20261126_093919_initial';
import * as migration_20261126_124055_v2_occasions_badges from './20261126_124055_v2_occasions_badges';
import * as migration_20261126_213255_cahier_des_charges from './20261126_213255_cahier_des_charges';
import * as migration_20261126_215046_logo_hero_photo from './20261126_215046_logo_hero_photo';
import * as migration_20261126_220129_vente_unite_carton from './20261126_220129_vente_unite_carton';
import * as migration_20261128_100720_ceremonies_telephones from './20261128_100720_ceremonies_telephones';

export const migrations = [
  {
    up: migration_20261126_093919_initial.up,
    down: migration_20261126_093919_initial.down,
    name: '20261126_093919_initial',
  },
  {
    up: migration_20261126_124055_v2_occasions_badges.up,
    down: migration_20261126_124055_v2_occasions_badges.down,
    name: '20261126_124055_v2_occasions_badges',
  },
  {
    up: migration_20261126_213255_cahier_des_charges.up,
    down: migration_20261126_213255_cahier_des_charges.down,
    name: '20261126_213255_cahier_des_charges',
  },
  {
    up: migration_20261126_215046_logo_hero_photo.up,
    down: migration_20261126_215046_logo_hero_photo.down,
    name: '20261126_215046_logo_hero_photo',
  },
  {
    up: migration_20261126_220129_vente_unite_carton.up,
    down: migration_20261126_220129_vente_unite_carton.down,
    name: '20261126_220129_vente_unite_carton',
  },
  {
    up: migration_20261128_100720_ceremonies_telephones.up,
    down: migration_20261128_100720_ceremonies_telephones.down,
    name: '20261128_100720_ceremonies_telephones'
  },
];
