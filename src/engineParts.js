export const MODEL_URL = '/models/engine-v1.glb';

// App part id -> names of the matching pieces inside the engine file.
export const enginePartMeshes = {
  sparkplug: /^plug_/,
  ignitioncoil: /^coil/,
  oilcap: /^oil_cap/,
  oilfilter: /^oil_filter/,
  sump: /^(oil_pan|drain_plug)/,
  alternator: /^alt_/,
  starter: /^starter_/,
  waterpump: /^pump_/
};
