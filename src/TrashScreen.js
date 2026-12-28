import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from './theme';
import { Button, Message } from './ui';

// PHPhotosError.userCancelled: se tocó "No permitir" en el aviso de iOS.
const isCancelled = (error) => String(error?.message ?? error).includes('3072');

export function TrashScreen({ review, onClose }) {
  const { trash, rescue, deleteTrash } = review;
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await deleteTrash();
      onClose();
    } catch (error) {
      if (!isCancelled(error)) {
        Alert.alert('No se borraron las fotos', String(error?.message ?? error));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12} disabled={busy}>
          <Text style={styles.back}>‹ Volver</Text>
        </Pressable>
        <Text style={styles.title}>Para borrar</Text>
      </View>

      {trash.length ? (
        <>
          <Text style={styles.hint}>Toca una foto para salvarla.</Text>
          <FlatList
            data={trash}
            numColumns={3}
            keyExtractor={(id) => id}
            style={styles.list}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Salvar foto"
                disabled={busy}
                onPress={() => rescue(item)}
                style={styles.cell}>
                <Image
                  source={{ uri: item }}
                  recyclingKey={item}
                  style={styles.thumbnail}
                  contentFit="cover"
                />
              </Pressable>
            )}
          />
          <View style={styles.footer}>
            <Button
              title={
                busy
                  ? 'Borrando…'
                  : `Borrar ${trash.length} ${trash.length === 1 ? 'foto' : 'fotos'}`
              }
              color={colors.trash}
              disabled={busy}
              onPress={confirm}
            />
            <Text style={styles.note}>
              Irán a «Eliminado» en Fotos, donde puedes recuperarlas unos 30 días.
            </Text>
          </View>
        </>
      ) : (
        <Message title="Nada para borrar" body="Desliza una foto a la izquierda para añadirla." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 10, gap: 8 },
  back: { color: colors.text, fontSize: 17 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  hint: { color: colors.muted, fontSize: 15, paddingHorizontal: 20, paddingBottom: 12 },
  list: { flex: 1 },
  cell: { width: '33.333%', aspectRatio: 1, padding: 1 },
  thumbnail: { flex: 1, backgroundColor: colors.card },
  footer: { padding: 20, gap: 12 },
  note: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
