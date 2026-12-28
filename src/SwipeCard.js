import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { colors } from './theme';

const FLING_VELOCITY = 800;
const SPRING = { damping: 18, stiffness: 180 };

const formatDate = (ms) =>
  ms
    ? new Date(ms).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Sin fecha';

// `enterFrom` (-1 | 0 | 1): lado por el que vuelve la foto al deshacer.
export function SwipeCard({ ref, photo, active, enterFrom, onDecide }) {
  const { width } = useWindowDimensions();
  const [failed, setFailed] = useState(false);
  const x = useSharedValue(enterFrom * width * 1.5);
  const y = useSharedValue(0);
  const leaving = useSharedValue(false);
  const threshold = width * 0.28;

  useEffect(() => {
    if (enterFrom) x.value = withSpring(0, SPRING);
    // Solo al montar la tarjeta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = useCallback(
    (direction) => onDecide(photo.id, direction < 0 ? 'trash' : 'kept'),
    [onDecide, photo.id]
  );
  const buzz = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const leave = (direction) => {
    'worklet';
    if (leaving.value) return;
    leaving.value = true;
    scheduleOnRN(buzz);
    x.value = withTiming(direction * width * 1.5, { duration: 220 }, () => {
      scheduleOnRN(finish, direction);
    });
  };

  // Para los botones de abajo.
  useImperativeHandle(ref, () => ({ swipe: leave }));

  const pan = usePanGesture({
    enabled: active,
    onUpdate: (event) => {
      'worklet';
      if (leaving.value) return;
      x.value = event.translationX;
      y.value = event.translationY * 0.4;
    },
    onDeactivate: (event) => {
      'worklet';
      if (leaving.value) return;
      const flung =
        Math.abs(event.velocityX) > FLING_VELOCITY && event.velocityX * event.translationX > 0;
      if (!event.canceled && (Math.abs(event.translationX) > threshold || flung)) {
        leave(Math.sign(event.translationX));
      } else {
        x.value = withSpring(0, SPRING);
        y.value = withSpring(0, SPRING);
      }
    },
  });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: `${interpolate(x.value, [-width, width], [-14, 14])}deg` },
    ],
  }));
  const trashStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [-threshold, 0], [1, 0], 'clamp'),
  }));
  const keepStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [0, threshold], [0, 1], 'clamp'),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[styles.card, cardStyle]}
        accessible={active}
        accessibilityLabel={`Foto del ${formatDate(photo.creationTime)}`}>
        <Image
          source={{ uri: photo.id }}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          onError={() => setFailed(true)}
          onLoad={() => setFailed(false)}
        />
        {failed ? (
          <Text style={styles.error}>
            No se pudo cargar esta foto.{'\n'}Si está en iCloud, revisa tu conexión.
          </Text>
        ) : null}
        <Text style={styles.date}>{formatDate(photo.creationTime)}</Text>
        <Animated.Text style={[styles.stamp, styles.trashStamp, trashStyle]}>BORRAR</Animated.Text>
        <Animated.Text style={[styles.stamp, styles.keepStamp, keepStyle]}>
          CONSERVAR
        </Animated.Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.card,
    borderRadius: 24,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  error: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  date: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  stamp: {
    position: 'absolute',
    top: 32,
    fontSize: 28,
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 4,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  trashStamp: {
    right: 24,
    color: colors.trash,
    borderColor: colors.trash,
    transform: [{ rotate: '12deg' }],
  },
  keepStamp: {
    left: 24,
    color: colors.keep,
    borderColor: colors.keep,
    transform: [{ rotate: '-12deg' }],
  },
});
