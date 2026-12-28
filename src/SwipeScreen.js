import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SwipeCard } from './SwipeCard';
import { colors } from './theme';
import { Button, Message } from './ui';

function RoundButton({ glyph, label, color, size = 68, disabled, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.round,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
        },
      ]}>
      <Text style={{ color, fontSize: size * 0.42, fontWeight: '700' }}>{glyph}</Text>
    </Pressable>
  );
}

export function SwipeScreen({ review, limited, onAddPhotos, onOpenTrash }) {
  const { deck, pos, history, trash, kept, undone, decide, undo, restart } = review;
  const topCard = useRef(null);
  const visible = deck.slice(pos, pos + 3);
  const remaining = deck.length - pos;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.count}>{remaining.toLocaleString('es')}</Text>
          <Text style={styles.muted}>por revisar</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={!trash.length}
          onPress={onOpenTrash}
          style={[styles.trashPill, !trash.length && { opacity: 0.4 }]}>
          <Text style={styles.trashText}>Para borrar: {trash.length}</Text>
        </Pressable>
      </View>

      {limited ? (
        <Pressable accessibilityRole="button" onPress={onAddPhotos} style={styles.limited}>
          <Text style={styles.muted}>
            Solo tengo acceso a algunas fotos. <Text style={styles.link}>Elegir más</Text>
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.deck}>
        {remaining ? (
          visible
            .map((photo, i) => (
              <SwipeCard
                key={photo.id}
                ref={i === 0 ? topCard : undefined}
                photo={photo}
                active={i === 0}
                enterFrom={undone?.id === photo.id ? (undone.choice === 'trash' ? -1 : 1) : 0}
                onDecide={decide}
              />
            ))
            .reverse()
        ) : (
          <Message
            title={trash.length || kept.length ? '¡Terminaste!' : 'No hay fotos'}
            body={
              trash.length
                ? 'Falta un paso: confirma las fotos que quieres borrar.'
                : kept.length
                  ? 'Ya revisaste todas tus fotos.'
                  : 'No encontré fotos en tu galería.'
            }>
            {trash.length ? (
              <Button
                title={`Ver las ${trash.length} para borrar`}
                color={colors.trash}
                onPress={onOpenTrash}
              />
            ) : null}
            {kept.length ? (
              <Button title="Revisar otra vez las conservadas" onPress={restart} />
            ) : null}
          </Message>
        )}
      </View>

      <View style={styles.actions}>
        <RoundButton
          glyph="✕"
          label="Borrar"
          color={colors.trash}
          disabled={!remaining}
          onPress={() => topCard.current?.swipe(-1)}
        />
        <RoundButton
          glyph="↺"
          label="Deshacer"
          color={colors.undo}
          size={52}
          disabled={!history.length}
          onPress={undo}
        />
        <RoundButton
          glyph="♥︎"
          label="Conservar"
          color={colors.keep}
          disabled={!remaining}
          onPress={() => topCard.current?.swipe(1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  count: { color: colors.text, fontSize: 24, fontWeight: '800' },
  muted: { color: colors.muted, fontSize: 14 },
  link: { color: colors.text, fontWeight: '700' },
  limited: { paddingHorizontal: 20, paddingBottom: 10 },
  trashPill: {
    backgroundColor: colors.trash,
    borderRadius: 22,
    minHeight: 44,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  trashText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  deck: { flex: 1, marginHorizontal: 16 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 28,
    paddingVertical: 18,
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    backgroundColor: colors.card,
  },
});
