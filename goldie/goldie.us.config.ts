import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ukConfig from './goldie.config';

// Reuse the approved V1 captures and layouts. Currency remains GBP in the UI.
// Run frame -> manifest -> verify only; do not regenerate the approved preview.
const metadataRoot = resolve(ukConfig.appRoot, 'metadata');
const appInfo = JSON.parse(readFileSync(resolve(metadataRoot, 'app-info/en-US.json'), 'utf8'));
const version = JSON.parse(readFileSync(resolve(metadataRoot, 'version/1.0/en-US.json'), 'utf8'));

export default {
  ...ukConfig,
  locales: ['en-US'],
  store: {
    ...ukConfig.store,
    name: appInfo.name,
    subtitle: { 'en-US': appInfo.subtitle },
    description: { 'en-US': version.description },
  },
  scenes: ukConfig.scenes.map((scene) => scene.kind === 'screenshot' ? {
    ...scene,
    headline: {
      'en-US': scene.id === 'shared-shop'
        ? 'One grocery list, together'
        : scene.headline!['en-GB'],
    },
    subhead: { 'en-US': scene.subhead!['en-GB'] },
  } : scene),
};
