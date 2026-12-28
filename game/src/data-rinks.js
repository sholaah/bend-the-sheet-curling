// The 12 rinks. `ice` scales friction (below 1 = faster, keener ice), `curl` scales how
// hard spin bends the stone, `bank` scales the cambered bend's carve, `board` is how lively
// the boards are, and the colours dress the sheet.
export const RINKS = [
  { name: 'Cornerstone Arena', city: 'Calgary', ice: 0.94, curl: 1.05, bank: 1.0, board: 0.55, iceTint: '#dceef7', deep: '#123a52', accent: '#e33f4e', note: 'The original bent sheet. Honest ice, honest boards.' },
  { name: 'Aurora Bend', city: 'Tromsø', ice: 0.9, curl: 1.18, bank: 1.06, board: 0.48, iceTint: '#d8f3ee', deep: '#0d2f3d', accent: '#2ee6a8', note: 'Northern lights overhead, extra curl underfoot.' },
  { name: 'The Elbow Room', city: 'Winnipeg', ice: 1.04, curl: 0.92, bank: 0.96, board: 0.62, iceTint: '#e8eef2', deep: '#26313d', accent: '#ffb02e', note: 'Slow, heavy ice. Weight is everything here.' },
  { name: 'Kink & Granite', city: 'Perth', ice: 0.97, curl: 1.0, bank: 1.1, board: 0.5, iceTint: '#e2ecf5', deep: '#1b2c4a', accent: '#7c5cff', note: 'A steep bank that rewards brave spin.' },
  { name: 'Fjordlight Hall', city: 'Trondheim', ice: 0.92, curl: 1.1, bank: 1.02, board: 0.52, iceTint: '#d9f0f7', deep: '#10394f', accent: '#38b6ff', note: 'Keen and glassy; draws run forever.' },
  { name: 'The Switchback', city: 'Annecy', ice: 0.99, curl: 1.22, bank: 0.94, board: 0.58, iceTint: '#e6eef7', deep: '#2a2140', accent: '#ff6b9d', note: 'Wild curl, shy bank. Aim further out than feels right.' },
  { name: 'Granite Corner', city: 'Inverness', ice: 1.08, curl: 0.88, bank: 0.98, board: 0.7, iceTint: '#e9ecec', deep: '#2e2a24', accent: '#d98a3d', note: 'Old stones, springy boards, no freebies.' },
  { name: 'Midnight Sheet', city: 'Kitami', ice: 0.88, curl: 1.08, bank: 1.04, board: 0.45, iceTint: '#d5e8f8', deep: '#0a1f3d', accent: '#4d7cff', note: 'The fastest ice on the tour. Feather the weight.' },
  { name: 'The Hairpin', city: 'Bern', ice: 0.96, curl: 1.14, bank: 1.14, board: 0.5, iceTint: '#e0f0ea', deep: '#12332c', accent: '#ffd23d', note: 'The bank grabs hard; under-spin and you are in the boards.' },
  { name: 'Harbour Bend', city: 'St. John\'s', ice: 1.02, curl: 0.96, bank: 0.92, board: 0.66, iceTint: '#e4edf0', deep: '#23343a', accent: '#ff7a45', note: 'Sea air, soft bank, boards with opinions.' },
  { name: 'Vistula Iceworks', city: 'Warsaw', ice: 0.95, curl: 1.02, bank: 1.08, board: 0.54, iceTint: '#ddebf5', deep: '#33203a', accent: '#e33f8e', note: 'A converted factory with a vicious corner.' },
  { name: 'The Last Turn', city: 'Duluth', ice: 1.0, curl: 1.0, bank: 1.0, board: 0.6, iceTint: '#e3edf4', deep: '#1d2b33', accent: '#37c978', note: 'Championship ice. Everything is exactly as advertised.' },
];
