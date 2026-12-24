// Written by tools/pack.py from tools/region.py: what differs from region to region. Points are lon, lat.
export const ORIGIN = [46.0309, 41.5414], HOME = [45.9781, 41.6182], INTRO = [45.9212, 41.6222], SOAR = [45.7142, 41.456], FLOCK = [45.9228, 41.619];
export const CENTRES = [[45.9781, 41.6182, 1.0], [45.9226, 41.619, 1.9]];      // towns: the last number says how quickly the town look fades (1 = about 1500 m)
export const OLD = [45.9206, 41.6215, 900];                           // the old hill town and its radius in metres
export const PARAPET = [[45.886, 41.6007, 900]];      // painted concrete blocks instead of steel guard rails
export const PARKED = [[45.979946, 41.62092, 209, "bus"], [45.980045, 41.621054, 209, "bus"], [45.980085, 41.621107, 209, "bus"]];      // lon, lat, heading, kind: vehicles that always stand here
export const CYPRESS = [[45.9222, 41.62, 750], [45.9337, 41.6067, 420], [46.0007, 41.5777, 300]];      // here half of the conifers are cypresses
