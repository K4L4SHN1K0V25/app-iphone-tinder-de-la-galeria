import { presentPermissionsPicker, usePermissions } from 'expo-media-library';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { SwipeScreen } from './src/SwipeScreen';
import { TrashScreen } from './src/TrashScreen';
import { colors } from './src/theme';
import { Button, Message } from './src/ui';
import { useReview } from './src/useReview';

function Gallery({ limited }) {
  const review = useReview();
  const [showTrash, setShowTrash] = useState(false);

  if (review.error) {
    return (
      <Message title="No pude leer tus fotos" body={String(review.error.message ?? review.error)}>
        <Button title="Reintentar" onPress={review.reload} />
      </Message>
    );
  }
  if (!review.ready) return <ActivityIndicator style={styles.fill} color={colors.text} />;
  if (showTrash) return <TrashScreen review={review} onClose={() => setShowTrash(false)} />;
  return (
    <SwipeScreen
      review={review}
      limited={limited}
      onAddPhotos={() => presentPermissionsPicker(['photo'])}
      onOpenTrash={() => setShowTrash(true)}
    />
  );
}

function Root() {
  const [permission, requestPermission] = usePermissions();

  if (!permission) return <ActivityIndicator style={styles.fill} color={colors.text} />;
  if (permission.granted) return <Gallery limited={permission.accessPrivileges === 'limited'} />;
  return (
    <Message
      title="Limpia tu galería"
      body={
        'Desliza a la izquierda para borrar y a la derecha para conservar.\n\n' +
        (permission.canAskAgain
          ? 'Para empezar necesito acceso a tus fotos. No salen de tu iPhone.'
          : 'El acceso a tus fotos está desactivado. Actívalo en Ajustes › Fotos.')
      }>
      {permission.canAskAgain ? (
        <Button title="Dar acceso a mis fotos" color={colors.keep} onPress={requestPermission} />
      ) : (
        <Button title="Abrir Ajustes" onPress={() => Linking.openSettings()} />
      )}
    </Message>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="light" />
          <Root />
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  root: { flex: 1, backgroundColor: colors.background },
});
