import React from 'react';
import { Alert, View } from 'react-native';
import { create } from 'zustand';
import mobileAds, { AdsConsent, BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const unitId = __DEV__ ? TestIds.BANNER : 'ca-app-pub-4466499836015613/3109666335';
const useAds = create(() => ({ ready: false, options: false }));
export const usePrivacyOptions = () => useAds(state => state.options);

let busy = false;
let started = false;
let initialized = false;

async function updateConsent(edit: boolean) {
  if (busy) return;
  busy = true;
  // Remove any existing ad before the user changes their choices.
  useAds.setState({ ready: false });
  try {
    const info = edit
      ? await AdsConsent.showPrivacyOptionsForm()
      : await AdsConsent.gatherConsent();
    useAds.setState({ options: info.privacyOptionsRequirementStatus === 'REQUIRED' });
    if (!info.canRequestAds) return;
    if (!initialized) {
      await mobileAds().initialize();
      initialized = true;
    }
    useAds.setState({ ready: true });
  } catch {
    // No ad requests on a failed consent update. Keep privacy controls reachable.
    if (edit) Alert.alert('Privacy choices unavailable', 'Please try again later.');
    else {
      const info = await AdsConsent.getConsentInfo().catch(() => null);
      useAds.setState({ options: info?.privacyOptionsRequirementStatus === 'REQUIRED' });
    }
  } finally {
    busy = false;
  }
}

export function startConsent() {
  if (started) return;
  started = true;
  void updateConsent(false);
}

export const showPrivacyOptions = () => updateConsent(true);

export function HomeBanner() {
  const ready = useAds(state => state.ready);
  if (!ready) return null;
  return (
    <View style={{ alignItems: 'center', marginTop: 24 }}>
      <BannerAd unitId={unitId} size={BannerAdSize.BANNER} />
    </View>
  );
}
