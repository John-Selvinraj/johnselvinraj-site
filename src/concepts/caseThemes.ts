/** Each client's colors, taken from its artwork. `rings` runs from the outside in; text sits on them, so `on` and `soft` must stay readable. */
export interface Theme { rings: [string, string, string, string]; on: string; soft: string; pale: string; line: string; ink: string }
const theme = (rings: Theme['rings'], soft: string, pale: string, line: string, ink: string, on = '#FFFFFF'): Theme => ({ rings, on, soft, pale, line, ink });
export const THEMES: Record<string, Theme> = {
  '100ms': theme(['#080D45', '#0D1970', '#142BA4', '#2350F0'], '#8FE4FF', '#E9EEFF', '#2350F0', '#10143F'),
  'alli-ai': theme(['#02353A', '#04484A', '#066A63', '#07806F'], '#D6FF5C', '#E3F6EF', '#077A6F', '#02353A'),
  'mage-data': theme(['#260A45', '#41116D', '#5E1786', '#8A22A0'], '#FFB3E2', '#F7E8FA', '#8A22A0', '#2A0B52'),
  inmobi: theme(['#6B0B45', '#7F0E4A', '#A31A50', '#C92351'], '#FFE08A', '#FFEDEA', '#C92351', '#3A0733'),
  'scoop-solar': theme(['#FF6B1F', '#FF8B2B', '#FFAE3C', '#FFD65F'], '#5E0F35', '#FFF1DE', '#B93A0A', '#5E0F35', '#4A0A2A'),
  lambdatest: theme(['#1B1266', '#291C8C', '#3E2CC4', '#5A3DE8'], '#7CF2E0', '#EFEBFF', '#5A3DE8', '#1B1266'),
  vaultree: theme(['#04303B', '#064552', '#0A5F6B', '#0C7680'], '#FFD34D', '#E2F4F4', '#0C7680', '#04303B'),
  'kwik-kopy-australia': theme(['#8E0F4E', '#A01454', '#B81C60', '#C9266B'], '#FFE27A', '#FFEAF1', '#C9266B', '#5A002D'),
  'the-good-leaf': theme(['#CFE99B', '#DDF1B2', '#EAF7CB', '#FFFDEB'], '#226B2E', '#F1F8E0', '#2F7D3B', '#12452F', '#12452F'),
  outomated: theme(['#05647D', '#066C86', '#07748F', '#087F9C'], '#A8F1FF', '#E0F5FA', '#05647D', '#0B3A4A'),
  'northern-performance': theme(['#4A0710', '#6E0B18', '#8E1020', '#B81A2E'], '#FFC9B8', '#FDECEA', '#B81A2E', '#1D0A12'),
  'anandhamaya-yoga-studio': theme(['#FFB59A', '#FFC6AB', '#FFD8BF', '#FFEBD8'], '#9E2448', '#FFF3EA', '#C23A5C', '#6A1B4D', '#5A1541'),
  lockall: theme(['#F2A900', '#FFBE1F', '#FFD04A', '#FFE27F'], '#7A3200', '#FFF7DE', '#16205E', '#16205E', '#16205E'),
};
