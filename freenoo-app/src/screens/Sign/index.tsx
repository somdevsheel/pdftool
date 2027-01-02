import React, { useRef } from 'react';
import { Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import * as FS from 'expo-file-system/legacy';

const editor = 'file:///android_asset/sign/index.html';

export function SignScreen({ navigation }: any) {
  const saving = useRef(false);
  const localPage = useRef(false);

  async function receive({ nativeEvent }: WebViewMessageEvent) {
    // Android WebMessageListener reports an opaque origin for file URLs.
    // Verify the top-level document at load time instead of comparing that origin to a path.
    if (!localPage.current || saving.current) return;
    saving.current = true;
    try {
      const data = nativeEvent.data;
      if (!FS.cacheDirectory || !data.startsWith('JVBERi0') || data.length > 42000000)
        throw new Error('Unsupported result');
      const fileName = 'FreeNoo-signed-' + Date.now() + '.pdf';
      const uri = FS.cacheDirectory + fileName;
      await FS.writeAsStringAsync(uri, data, { encoding: FS.EncodingType.Base64 });
      navigation.navigate('PdfPreviewScreen', { uri, fileName });
    } catch {
      Alert.alert('Could not open signed copy', 'Try a smaller PDF or free up storage.');
    } finally {
      saving.current = false;
    }
  }

  return (
    <SafeAreaView style={{flex:1}} edges={['bottom','left','right']}>
      <WebView
        source={{uri:editor}}
        onLoadStart={() => { localPage.current = false; }}
        onLoad={({nativeEvent}) => { localPage.current = nativeEvent.url === editor; }}
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={({url}) => url === editor}
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        setSupportMultipleWindows={false}
        setBuiltInZoomControls={false}
        domStorageEnabled={false}
        onMessage={receive}
      />
    </SafeAreaView>
  );
}
