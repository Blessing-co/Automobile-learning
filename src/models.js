// 3D models are streamed from Sketchfab. To swap one, replace its id
// (the 32-character code at the end of the model's Sketchfab URL).
const m = (id, title, author, note = '') => ({ id, title, author, note });

export const vehicleViews = {
  exterior: [m('89cc320440ef47c289c8b4f04ffee008', 'Kia Sportage GT-Line QL', 'Merc_TV')],
  gearbox: [m('940ec0a994d8466ebecdf976055adfe9', 'Car gearbox', '3D_Assets_Studio', 'Renault gearbox, shown for training.')],
  suspension: [
    m('bd202ee134454402bf398ca906c8e2f5', 'MacPherson strut', 'vr.designer_09', 'Generic strut assembly.'),
    m('108faf69976747c09a21968727a13255', 'Chassis and suspension', 'UnforgettableName', 'Rear-wheel-drive chassis, shown to teach layout. The reference Sportage is front-wheel drive.')
  ]
};

// Parts inside the engine file are listed in engineParts.js, not here.
// Keys match the part ids in data.js. A part with no entry shows a "no model yet" card.
export const partModels = {
  fusebox: m('a0468e992a1643d7a6cb50a40f4e6ffd', 'Car fuse box', 'Jorge3D'),
  clutch: m('59c531319b8941cdbb615fd850f6be86', 'Clutch disc', 'Indahpersari9'),
  enginemount: m('6fef50c1b346407ea387733b93ce2df8', 'Engine mount (scan)', 'rilot', 'Mount shape differs between cars.'),
  gearbox: m('940ec0a994d8466ebecdf976055adfe9', 'Car gearbox', '3D_Assets_Studio', 'Renault gearbox.'),
  battery: m('68c36c21b1be4fdb830b534187b48f92', 'Car battery', 'ScanMe'),
  airfilter: m('8abb290ca65a4d26bef88dabf85a6e82', 'Air filter housing', 'rilot', 'From a Ford Mustang. Shape differs on the Sportage.'),
  radiator: m('7694147996f54ee28d58d81566440b8e', 'Car radiator', 'flow3d'),
  brakefluid: m('25afdf34c7eb4ad2ba90c5873d3a2804', 'Brake fluid reservoir', 'Sanguine3DX', 'Race-car style reservoir.'),
  brakecaliper: m('5feda9dbf20a49cf9fd29d550e55e4b9', 'Brake disc and caliper', 'vladivpg'),
  shock: m('92e61757780840a683abdd38c4e8a700', 'Coilover shock absorber', 'rprispil'),
  controlarm: m('4409fdf3305e44f7b9a36b4ae8de6bba', 'Lower control arm', 'UnforgettableName'),
  driveshaft: m('82c540f28eca47adba0575b07bd9f022', 'Drive shaft', 'CompozipStudios', 'May not show the CV joints of a front axle.'),
  exhaust: m('f4ac64c4e0364cc7a5e0b4126727503e', 'Exhaust system', 'kryoxshade'),
  fuelpump: m('721de0fd8bb84404a7650b679f6b9341', 'Fuel pump', 'Matteo.De.Carolis')
};
