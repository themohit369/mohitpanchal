/* Serves a picture or PDF uploaded in the dashboard (kept in Firestore) at /media/<id>. */
const DOCS = 'https://firestore.googleapis.com/v1/projects/mohitpanchal-portfolio/databases/(default)/documents/site_media/', KEY = 'AIzaSyBM92uvPOECKIoV6DyI8ZcNUmsMVtWlcQk';
module.exports = async (req, res) => {
  const id = String(req.query.id || ''); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return res.status(404).send('Not found');
  const r = await fetch(`${DOCS}${id}?key=${KEY}`); if (!r.ok) return res.status(r.status === 404 ? 404 : 502).send('Not found');
  const f = (await r.json()).fields || {}, type = f.type?.stringValue || ''; if (!/^(image\/(webp|png|jpeg|gif)|font\/(woff2?|ttf|otf)|application\/pdf)$/.test(type)) return res.status(404).send('Not found');
  res.setHeader('Content-Type', type); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable'); res.send(Buffer.from(f.data?.stringValue || '', 'base64'));
};
