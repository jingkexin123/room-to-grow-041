// RTG1 stores only the review MP4 header, audio chunks and the interleaving map.
// The authenticated data binds every envelope to its title and the silent MP4.
async function unlockMovie(title, keyText) {
  const failed = () => new Error('Review media unavailable');
  if (title !== 'feature') throw failed();
  if (typeof keyText !== 'string' || !/^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(keyText)) throw failed();
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) throw failed();
  const raw = Uint8Array.from(atob(keyText.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0));
  let key;
  try {
    key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  } finally {
    raw.fill(0);
  }

  async function read(extension) {
    const response = await fetch('media/' + title + extension + '?v=r6-31a31e3099', {
      mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) throw failed();
    return new Uint8Array(await response.arrayBuffer());
  }
  const [video, packet] = await Promise.all([read('.mp4'), read('.bin')]);
  if (packet.length < 12 + 16 + 44) throw failed();
  const prefix = new TextEncoder().encode('RTG1/' + title);
  const aad = new Uint8Array(prefix.length + 32);
  aad.set(prefix);
  aad.set(new Uint8Array(await subtle.digest('SHA-256', video)), prefix.length);

  const patch = new Uint8Array(await subtle.decrypt({
    name: 'AES-GCM', iv: packet.subarray(0, 12), additionalData: aad, tagLength: 128
  }, key, packet.subarray(12)));
  try {
    const table = new DataView(patch.buffer);
    const size = table.getUint32(32);
    let fromVideo = table.getUint32(36);
    const count = table.getUint32(40);
    let literal = 44 + 4 * count;
    if (literal > patch.length || fromVideo > video.length ||
        size !== video.length - fromVideo + patch.length - literal) throw failed();
    const output = new Uint8Array(size);
    let cursor = 0;
    for (let i = 0; i < count; ++i) {
      const n = table.getInt32(44 + i * 4);
      if (n > 0) {
        if (fromVideo + n > video.length) throw failed();
        output.set(video.subarray(fromVideo, fromVideo + n), cursor);
        fromVideo += n;
      } else {
        if (n === 0 || literal - n > patch.length) throw failed();
        output.set(patch.subarray(literal, literal - n), cursor);
        literal -= n;
      }
      cursor += Math.abs(n);
    }
    if (cursor !== size || fromVideo !== video.length || literal !== patch.length) throw failed();
    const digest = new Uint8Array(await subtle.digest('SHA-256', output));
    if (!digest.every((b, i) => b === patch[i])) throw failed();
    return new Blob([output], {type: 'video/mp4'});
  } finally {
    patch.fill(0);
  }
}
