/**
 * Preview image for a certificate: its first page as a 360px JPEG, kept in
 * public/certificate/thumbs under the same name as the original file.
 */
export function certThumb(cert) {
  return cert.file.replace(/^\/certificate\//, '/certificate/thumbs/').replace(/\.(pdf|webp|png|jpe?g)$/i, '.jpg');
}
