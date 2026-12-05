/**
 * NOIR MOTORWORKS — a fictional hypercar atelier in Karachi. Concept site by Metaversal Solutions.
 * The 3D car is the client's own model; inventory, prices and services are illustrative.
 */
export const brand = {
  name: 'NOIR',
  full: 'NOIR MOTORWORKS',
  city: 'Karachi',
  address: 'Korangi Creek Avenue, Karachi',
  phone: '+92 300 0000000',
  whatsapp: 'https://wa.me/923000000000',
  maker: 'Metaversal Solutions',
  makerUrl: 'https://metaversalsolution.com',
};

export const v = (id: string, mobile = false) => `/v/${id}${mobile ? '-m' : ''}.mp4`;
export const poster = (id: string) => `/v/${id}.jpg`;
export const p = (id: string, mobile = false) => `/p/${id}${mobile ? '-m' : ''}.webp`;

/** the scroll tour around the 3D car — one camera shot per stop */
export const tour = [
  { id: 'intro', kicker: 'Inventory No. 001', title: 'One of one.', line: 'Carbon, light and 1,360 horses — waiting under the lamps.', stat: null },
  { id: 'side', kicker: 'Power', title: '1,360', unit: 'PS', line: 'One horsepower for every kilogram. The ratio that named a legend.', stat: '1 : 1' },
  { id: 'rear', kicker: 'Top speed', title: '440', unit: 'km/h', line: 'Active aero lifts at speed and folds flat when you need to stop.', stat: '2.8 s · 0–100' },
  { id: 'top', kicker: 'Weight', title: '1,360', unit: 'kg', line: 'A carbon-fibre monocoque, carbon wheels, carbon everything.', stat: 'Carbon tub' },
  { id: 'wheel', kicker: 'Stopping', title: 'Carbon', unit: 'ceramic', line: 'Brakes that shrug off 400 km/h, again and again.', stat: '0–400–0' },
] as const;

export const paints = [
  { id: 'arctic', name: 'Arctic White', hex: '#f2f3f5' },
  { id: 'obsidian', name: 'Obsidian', hex: '#2a2c30' },
  { id: 'ignition', name: 'Ignition Orange', hex: '#ff6a2a' },
  { id: 'abyss', name: 'Abyss Blue', hex: '#3f63ff' },
  { id: 'venom', name: 'Venom Green', hex: '#a6ff3d' },
  { id: 'crimson', name: 'Crimson', hex: '#d7263d' },
];

export const performance = [
  { v: 1360, suffix: ' PS', label: 'Power' },
  { v: 2.8, suffix: ' s', label: '0 – 100 km/h', dec: 1 },
  { v: 440, suffix: ' km/h', label: 'Top speed' },
  { v: 1360, suffix: ' kg', label: 'Dry weight' },
];

export const details = [
  { v: 'details-digital-gauges', t: 'The cockpit', d: 'A digital cluster that wakes up before you do.' },
  { v: 'details-brake-disc-wheel', t: 'Carbon ceramics', d: 'Brakes built for the second lap, not the first.' },
  { v: 'details-carbon-weave-machine', t: 'Woven carbon', d: 'Every panel laid by hand, layer by layer.' },
  { v: 'details-tachometer', t: 'Rev counter', d: 'Nine thousand reasons to keep your foot down.' },
  { v: 'details-start-button-hand', t: 'Ignition', d: 'One press. 1,360 reasons to smile.' },
  { v: 'details-red-headlight-close', t: 'Light signature', d: 'Recognisable in the rear-view mirror, briefly.' },
];

export const atelier = [
  { v: 'engine-v8-bay', t: 'Engine builds' },
  { v: 'engine-grinder-sparks', t: 'Fabrication' },
  { v: 'engine-turbo-engine', t: 'Turbo tuning' },
  { v: 'engine-welding-blue', t: 'Exhaust work' },
  { v: 'engine-pegboard-tools', t: 'Precision service' },
];

export const services = [
  { icon: 'shield-check', t: 'Paint protection film', d: 'Self-healing PPF, invisible from a metre away.', v: 'showroom-ceramic-pass' },
  { icon: 'steam', t: 'Ceramic & detailing', d: 'Foam, clay, polish, ceramic — a mirror that lasts.', v: 'showroom-foam-wash' },
  { icon: 'tool', t: 'Factory-grade service', d: 'Certified technicians, genuine parts, full records.', v: 'engine-turbo-engine' },
  { icon: 'key', t: 'Climate storage', d: 'Dehumidified, guarded, trickle-charged. Collected on call.', v: 'showroom-orange-night-garage' },
];

export const collection = [
  { img: 'orange-hypercar-rear', name: 'Hypercar · Ignition Orange', year: '2024', km: '1,200 km', tag: 'Reserved' },
  { img: 'hypercar-teal-flank', name: 'Hypercar · Teal Carbon', year: '2023', km: '3,400 km' },
  { img: 'orange-stripe-hypercar', name: 'Track special · Gulf livery', year: '2022', km: '800 km', tag: 'New arrival' },
  { img: 'hypercar-forest-road', name: 'GT · Rosso', year: '2021', km: '9,100 km' },
  { img: 'hypercar-rear-blue', name: 'Hypercar · Abyss Blue', year: '2024', km: '450 km' },
  { img: 'supercar-rear-lights-night', name: 'Supercar · Nero', year: '2023', km: '5,600 km' },
];

export const sounds = {
  start: '/a/engine-start.mp3',
  ignition: '/a/car-ignition.mp3',
  flyby: '/a/car-fly-by.mp3',
  whoosh: '/a/whoosh-swoosh.mp3',
  door: '/a/door-close.mp3',
  rain: '/a/rain-calm-night.mp3',
};
