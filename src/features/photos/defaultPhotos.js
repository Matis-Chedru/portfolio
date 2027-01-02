export const DEFAULT_PHOTOS = [
  { id: 1, title: 'Paragliding Sky', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/paragliding-sky.webp', is_uploaded: 0 },
  { id: 2, title: 'Paragliding Sunset', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/180s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/paragliding-sunset.webp', is_uploaded: 0 },
  { id: 3, title: 'Golden Horizon', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/golden-horizon.webp', is_uploaded: 0 },
  { id: 4, title: 'West Coast', camera: 'Nikon D5300 · 42mm · f/4.5 · 1/250s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/west-coast.webp', is_uploaded: 0 },
  { id: 5, title: 'Silhouette Branches', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/125s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/silhouette-branches.webp', is_uploaded: 0 },
  { id: 6, title: 'Ocean Sun', camera: 'Nikon D5300 · 140mm · f/11 · 1/500s · ISO 400', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/ocean-sun.webp', is_uploaded: 0 },
  { id: 7, title: 'Hill Dusk', camera: 'iPhone 11 · 4.25mm · f/1.8 · 1/1200s · ISO 32', format: 'Smartphone', location: 'La Réunion', description: '', src: '/photos/hill-dusk.webp', is_uploaded: 0 },
  { id: 8, title: 'Fire Clouds', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 110', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/fire-clouds.webp', is_uploaded: 0 },
  { id: 9, title: 'Palm Dusk', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-dusk.webp', is_uploaded: 0 },
  { id: 10, title: 'Palm Silhouette', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-silhouette.webp', is_uploaded: 0 },
  { id: 11, title: 'Dusk Clouds', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/dusk-clouds.webp', is_uploaded: 0 },
  { id: 12, title: 'Palm Twilight', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-twilight.webp', is_uploaded: 0 },
  { id: 13, title: 'Whale Surface', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/1500s · ISO 220', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/whale-surface.webp', is_uploaded: 0 },
  { id: 14, title: 'Sea Turtle Blue', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 220', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/sea-turtle-blue.webp', is_uploaded: 0 },
  { id: 15, title: 'Sea Turtle Swim', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 200', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/sea-turtle-swim.webp', is_uploaded: 0 },
  { id: 16, title: 'Tropical Bird', camera: 'Nikon D5300 · 140mm · f/8.0 · 1/1000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/tropical-bird.webp', is_uploaded: 0 },
  { id: 17, title: 'Waves Cliff', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/waves-cliff.webp', is_uploaded: 0 },
];

export const EMPTY_FORM = {
  title: '',
  camera: '',
  format: 'Numérique',
  location: '',
  description: '',
};

export function formatFrameCode(index) {
  const num = String(index + 1).padStart(2, '0');
  return `${num}A`;
}

export function shortExifLabel(camera) {
  if (!camera) return 'EXIF N/A';
  const parts = String(camera).split('·').map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 2) return parts.join(' · ');
  return parts.slice(1, 4).join(' ');
}
