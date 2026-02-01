import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, BackHandler, Platform, ActivityIndicator, SafeAreaView, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';
import { Camera } from 'expo-camera'; // For permission check
import * as ImagePicker from 'expo-image-picker'; // For permission check

// ★ IMPORTANT: Replace this URL with your deployed Web App URL (Netlify, Vercel, etc.)
// Localhost (http://10.0.2.2:5173 for Android Emulator) can be used for dev but requires the web app to be running.
const WEB_APP_URL = 'https://rosarium-app.netlify.app'; 

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // 1. Request Camera & Media Permissions on Launch
  useEffect(() => {
    (async () => {
      const cameraStatus = await Camera.requestCameraPermissionsAsync();
      const mediaStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setHasPermission(
        cameraStatus.status === 'granted' && mediaStatus.status === 'granted'
      );
    })();
  }, []);

  // 2. Handle Android Hardware Back Button
  useEffect(() => {
    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true; // Prevent default behavior (exit app)
      }
      return false; // Default behavior (exit app)
    };

    BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
  }, [canGoBack]);

  // Loading Indicator
  const LoadingSpinner = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#15803d" />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDFBF7" />
      <WebView
        ref={webViewRef}
        source={{ uri: WEB_APP_URL }}
        style={styles.webview}
        
        // Capabilities
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        
        // File Upload / Camera Support
        allowFileAccess={true}
        allowFileAccessFromFileURLs={true}
        allowUniversalAccessFromFileURLs={true}
        originWhitelist={['*']}
        
        // Navigation State
        onNavigationStateChange={(navState) => {
          setCanGoBack(navState.canGoBack);
        }}
        
        // Loading State
        startInLoadingState={true}
        renderLoading={LoadingSpinner}
        
        // Improve Android Performance
        overScrollMode="never"
        textZoom={100}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDFBF7',
  },
  webview: {
    flex: 1,
    backgroundColor: '#FDFBF7',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FDFBF7',
    zIndex: 100,
  },
});