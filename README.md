# Swipe Galería

App para iPhone (Expo) que limpia tu galería al estilo Tinder:

- **Izquierda** (o ✕): marcar para borrar
- **Derecha** (o ♥): conservar
- **↺**: deshacer

Al deslizar no se borra nada todavía. Las fotos marcadas se juntan en «Para borrar»,
donde puedes salvar alguna tocándola y borrar el resto de una vez. iOS pide confirmación
y las manda a «Eliminado», donde se pueden recuperar unos 30 días.

El progreso se guarda, así que puedes seguir otro día. Las fotos no salen del iPhone.

## Usarla con Expo Go

1. Instala **Expo Go** desde la App Store.
2. En tu computadora, con Node.js 22 o posterior:

   ```sh
   npm install
   npm start
   ```

3. Con el iPhone en la misma red Wi-Fi, escanea el QR con la cámara.
   Si no conecta, usa `npm run tunnel`.
4. Al pedir permiso, elige **acceso completo** a las fotos.

El proyecto usa Expo SDK 58. Expo Go para iPhone solo abre la versión de SDK que soporta;
si dice que el proyecto es incompatible, actualiza Expo Go desde la App Store.

## Pruebas

```sh
npm test
```
