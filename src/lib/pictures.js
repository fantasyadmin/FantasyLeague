import { Platform } from 'react-native';
import { api } from '../api/endpoints';

const CLOUD_PREFIX = 'https://res.cloudinary.com/';

/**
 * Profile pictures live on Cloudinary and are stored as full URLs in Player.picture.
 * Older values (Firebase file names) are ignored so lists fall back to initials instead of failing requests.
 * `size` asks Cloudinary for a small, face-centred, auto-format copy.
 */
export function pictureUrl(picture, size = 128) {
  if (!picture || !picture.startsWith(CLOUD_PREFIX)) return null;
  const px = Math.round(size * 2);
  return picture.replace('/image/upload/', `/image/upload/c_fill,g_face,w_${px},h_${px},f_auto,q_auto/`);
}

/** Kept as a hook so Avatar stays unchanged. */
export function usePictureUrl(picture, size) {
  return pictureUrl(picture, size);
}

/** Uploads a local image straight to Cloudinary with a signature from our server. Returns the stored URL. */
export async function uploadPicture(asset) {
  const uri = asset.uri;
  const sig = await api.uploadSignature();
  const form = new FormData();
  if (Platform.OS === 'web') {
    form.append('file', await (await fetch(uri)).blob(), 'profile.jpg');
  } else {
    // Native FormData cannot carry a file in this Expo version, but Cloudinary accepts the image as a data URI string.
    form.append('file', `data:image/jpeg;base64,${asset.base64}`);
  }
  ['api_key', 'timestamp', 'signature', 'folder', 'public_id', 'overwrite', 'invalidate'].forEach((k) => form.append(k, String(sig[k])));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloud_name}/image/upload`, { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.secure_url) throw new Error((json.error && json.error.message) || 'upload failed');
  return json.secure_url;
}
