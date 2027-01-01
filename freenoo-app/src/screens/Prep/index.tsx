import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, ScrollView, Text, TextInput, TouchableOpacity, Image, NativeModules, Alert } from 'react-native';
import * as Picker from 'expo-document-picker';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../../theme/useTheme';
import { Icon } from '../../components/common/Icon';
import { saveToPublicDownloads } from '../../utils/localFiles';

const modes = [
  { id: 'photo', label: 'Photo', icon: 'person-outline', w: '413', h: '531', limits: [50, 30, 20], min: 20 },
  { id: 'signature', label: 'Signature', icon: 'pencil-outline', w: '420', h: '140', limits: [20, 15, 10], min: 10 },
  { id: 'scan', label: 'PDF', icon: 'document-outline', w: '', h: '', limits: [100, 200, 500], min: 0 },
  { id: 'resize', label: 'Custom', icon: 'resize-outline', w: '800', h: '800', limits: [200, 500, 1000], min: 0 },
];

export function PrepScreen({ route, navigation }: any) {
  const t = useTheme();
  const [mode, setMode] = useState(modes.find(m => m.id === route.params?.tool?.id) || modes[0]);
  const [width, setWidth] = useState(mode.w);
  const [height, setHeight] = useState(mode.h);
  const [kb, setKb] = useState(String(mode.limits[0]));
  const [dpi, setDpi] = useState('');
  const [crop, setCrop] = useState(mode.id === 'photo');
  const [asset, setAsset] = useState<Picker.DocumentPickerAsset>();
  const [result, setResult] = useState<{uri: string; size: number}>();
  const [busy, setBusy] = useState(false);
  const pdf = mode.id === 'scan';
  const muted = { color: t.textSoft, fontSize: 13, lineHeight: 19 };
  const title = { color: t.text, fontSize: 16, fontWeight: '700' as const };
  const row = { flexDirection: 'row' as const, gap: 8 };
  const panel = { backgroundColor: t.surface, borderRadius: 18, padding: 16, gap: 14 };
  function choose(next: typeof mode) {
    if (pdf !== (next.id === 'scan')) setAsset(undefined);
    setMode(next); setResult(undefined); setWidth(next.w); setHeight(next.h);
    setKb(String(next.limits[0])); setCrop(next.id === 'photo');
    setDpi('');
  }
  async function pick() {
    try {
      const data = await Picker.getDocumentAsync({ type: pdf ? 'application/pdf' : ['image/jpeg','image/png','image/webp'], copyToCacheDirectory: true });
      if (!data.canceled) { setAsset(data.assets[0]); setResult(undefined); }
    } catch { Alert.alert('Could not open file', 'Choose a different file.'); }
  }
  async function prepare() {
    if (!asset) return pick();
    if (!/^\d+$/.test(kb) || +kb < 1 || +kb > 10000) return Alert.alert('Enter a limit from 1 to 10,000 KB.');
    if (!pdf && (![width,height].every(n => /^\d+$/.test(n) && +n >= 1 && +n <= 3000) || +width * +height > 6000000))
      return Alert.alert('Use 1–3,000 pixels per side and at most 6 megapixels.');
    if (!pdf && dpi && (!/^\d+$/.test(dpi) || +dpi < 1 || +dpi > 65535))
      return Alert.alert('Enter a whole number from 1 to 65,535 DPI or leave it blank.');
    setBusy(true); setResult(undefined);
    try {
      const uri = await NativeModules.UploadPrep.prepare(asset.uri, pdf, +width, +height, crop, +kb, pdf ? 0 : +dpi);
      const info = await FS.getInfoAsync(uri);
      if (!info.exists || !info.size || info.size > +kb*1000) throw Error('Try a larger size limit.');
      setResult({ uri, size: info.size });
    } catch (e: any) { Alert.alert('Could not prepare file', e.message); }
    finally { setBusy(false); }
  }
  function field(label: string, value: string, update: (s: string) => void) {
    return <View style={{flex: 1, gap: 6}}>
      <Text style={muted}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={s => { update(s); setResult(undefined); }}
        keyboardType="number-pad" maxLength={5} style={{ ...title, backgroundColor: t.surface2, padding: 12, borderRadius: 10 }} />
    </View>;
  }
  function pill(label: string, active: boolean, press: () => void) {
    return <TouchableOpacity key={label} accessibilityRole="button" accessibilityState={{selected: active}}
      onPress={press} style={{flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 12,
        backgroundColor: active ? t.accentSoft : t.surface2, borderWidth: 1, borderColor: active ? t.accent : t.border}}>
      <Text style={{color: active ? t.accent : t.textSoft, fontWeight: '700', fontSize: 13}}>{label}</Text>
    </TouchableOpacity>;
  }
  return <SafeAreaView edges={['left','right','bottom']} style={{flex:1,backgroundColor:t.bg}}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,paddingBottom:24}}>
    <View pointerEvents={busy ? 'none' : 'auto'} style={{gap:16}}>
      <Text style={{...title, fontSize:26}}>Application files</Text>
      <View style={row}>{modes.map(m => <TouchableOpacity key={m.id} accessibilityRole="button" accessibilityState={{selected:m===mode}}
        style={{flex:1, alignItems:'center', gap:8, paddingVertical:14, borderRadius:14, backgroundColor:m===mode?t.accentSoft:t.surface}}
        onPress={() => choose(m)}>
        <Icon name={m.icon} color={m===mode?t.accent:t.textSoft} size={23}/>
        <Text style={{color:m===mode?t.accent:t.text,fontWeight:'600',fontSize:12}}>{m.label}</Text>
      </TouchableOpacity>)}</View>
      <TouchableOpacity onPress={pick} style={{...panel, alignItems:'center',borderWidth:1,borderStyle:'dashed',borderColor:t.borderLight}}>
        {asset && !pdf ? <Image source={{uri:asset.uri}} style={{width:'100%',height:95}} resizeMode="contain"/> :
          <Icon name="cloud-upload-outline" color={t.accent} size={32}/>}
        <Text numberOfLines={1} style={title}>{asset?.name || (pdf?'Choose a scanned PDF':'Choose an image')}</Text>
        <Text style={muted}>{asset ? 'Tap to replace' : pdf ? 'Up to 10 pages' : 'JPG, PNG or WebP'}</Text>
      </TouchableOpacity>
      <View style={panel}>
        <Text style={title}>{pdf ? 'PDF size limit' : 'JPG output'}</Text>
        <View style={row}>{mode.limits.map(n => pill(n+' KB', +kb===n, () => {setKb(String(n));setResult(undefined);} ))}</View>
        <View style={row}>
          {!pdf && field('Width (px)',width,setWidth)}
          {!pdf && field('Height (px)',height,setHeight)}
          {field('Max KB',kb,setKb)}
        </View>
        {!pdf && <View style={{...row,alignItems:'flex-end'}}>
          {field('DPI (optional)',dpi,setDpi)}
          {[72,150,300].map(n => pill(n+' DPI', +dpi===n, () => {setDpi(+dpi===n?'':String(n));setResult(undefined);}))}
        </View>}
        {!pdf && <Text style={muted}>DPI sets print size without changing pixel dimensions.</Text>}
        {!pdf && <View style={row}>{[false,true].map(c => pill(c?'Centre crop':'Fit on white',crop===c,()=>{setCrop(c);setResult(undefined);} ))}</View>}
        <Text style={muted}>{pdf ? 'Large PDFs are flattened into images. Text search, forms and digital signatures may be lost. Keep your original.' :
          mode.id==='photo' ? 'Passport-style portrait preset. Centre crop trims the edges.' :
          'Fit preserves the whole image and adds white space if needed.'} Check your exam notice for exact requirements.</Text>
      </View>
      {!result ? <TouchableOpacity onPress={prepare} style={{backgroundColor:'#CE392D',borderRadius:14,padding:16,alignItems:'center'}}>
        <Text style={{...title,color:'#fff'}}>{busy?'Preparing…':asset?'Prepare file':pdf?'Select PDF':'Select image'}</Text>
      </TouchableOpacity> : <View style={panel}>
        <Text style={title}>{pdf?'PDF':width+' × '+height+' JPG'}{!pdf && dpi ? ' · '+Number(dpi)+' DPI' : ''} · {(result.size/1000).toFixed(2)} KB</Text>
        {mode.min>0 && result.size < mode.min*1000 && <Text style={muted}>Below {mode.min} KB. Check the minimum allowed by your portal before uploading.</Text>}
        {pdf ? <TouchableOpacity onPress={()=>navigation.navigate('PdfPreviewScreen',{uri:result.uri,fileName:'Application.pdf'})}><Text style={title}>Review PDF →</Text></TouchableOpacity> :
          <Image source={{uri:result.uri}} style={{width:'100%',height:200}} resizeMode="contain"/>}
        <Text style={muted}>Check clarity before submitting. Your original is unchanged.</Text>
        <View style={row}>
          {pill('Save copy',true,async()=>{try {await saveToPublicDownloads(result.uri,'FreeNoo-'+mode.id+'-'+Date.now()+(pdf?'.pdf':'.jpg'));Alert.alert('File saved');}catch(e:any){Alert.alert('File not saved',e.message);}})}
          {pill('Share',false,()=>Sharing.shareAsync(result.uri).catch(()=>Alert.alert('Sharing unavailable')))}
        </View>
      </View>}
    </View>
    </ScrollView>
  </SafeAreaView>;
}
