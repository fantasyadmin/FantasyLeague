# Fantasy League צ'כונה - client

Expo 58 / React Native 0.88 (iOS, Android, web for development).

```
npm install
# local server: see ../FantasyServer (IIS Express on port 50123, local database)
copy .env.example .env      # then uncomment EXPO_PUBLIC_API_BASE
npx expo start              # press w for web, or scan the QR code with Expo Go
```

- `src/theme` design tokens (light/dark) and RTL helper, `src/ui` component kit, `src/api` the only place that talks to the server,
  `src/state/session.js` token + active league, `src/screens` all screens (same content and flow as the original app).
- Without `EXPO_PUBLIC_API_BASE` the app talks to the original Ruppin server URL.
