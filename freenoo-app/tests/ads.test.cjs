const assert = require('node:assert/strict');
const test = require('node:test');
const ts = require('typescript');
const fs = require('node:fs');

function loadAds(consent, dev = true) {
  const source = fs.readFileSync(require.resolve('../src/ads.android.tsx'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { esModuleInterop: false, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React },
  });
  let starts = 0;
  const mocks = {
    react: { default: { createElement: (type, props, child) => child ?? props } },
    'react-native': { Alert: { alert() {} } },
    zustand: {},
    'react-native-google-mobile-ads': {
      default: () => ({ initialize: async () => { starts++; } }),
      AdsConsent: consent, TestIds: { BANNER: 'test' }, BannerAdSize: { BANNER: 'BANNER' },
    },
  };
  mocks.zustand.create = init => {
    const store = require('zustand/vanilla').createStore(init);
    return Object.assign(select => select(store.getState()), store);
  };
  const api = {};
  new Function('require', 'exports', '__DEV__', outputText)(name => mocks[name], api, dev);
  return { ...api, starts: () => starts };
}

const tick = () => new Promise(resolve => setImmediate(resolve));
test('failed consent and restricted users never request ads', async () => {
  for (const gatherConsent of [async () => { throw Error(); }, async () => ({ canRequestAds: false })]) {
    const ads = loadAds({ gatherConsent, getConsentInfo: async () => ({}) });
    ads.startConsent();
    await tick();
    assert.equal(ads.starts(), 0);
    assert.equal(ads.HomeBanner(), null);
  }
});

test('one initialization, test banner in debug, privacy changes remove the banner', async () => {
  for (const dev of [true, false]) {
    const ads = loadAds({
      gatherConsent: async () => ({ canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }),
      showPrivacyOptionsForm: async () => ({ canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' }),
    }, dev);
    ads.startConsent();
    ads.startConsent();
    assert.equal(ads.HomeBanner(), null);
    await tick();
    assert.equal(ads.starts(), 1);
    assert.equal(ads.usePrivacyOptions(), true);
    assert.equal(ads.HomeBanner().unitId, dev ? 'test' : 'ca-app-pub-4466499836015613/3109666335');
    await ads.showPrivacyOptions();
    assert.equal(ads.HomeBanner(), null);
  }
});
