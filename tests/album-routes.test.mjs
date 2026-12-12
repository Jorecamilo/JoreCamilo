import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { albumSongs, songFromPath, songPath } from '../public/album-partes.js';

test('Permanent song identity is independent of display title and preserves fifteen slots', () => {
  assert.equal(albumSongs.length, 15);
  const song = songFromPath('/pecado-original/la-madravilla');
  assert.equal(song.id, 'madravilla'); assert.equal(song.number, 7); assert.equal(song.part, 'claridad');
  assert.equal(songFromPath('/pecado-original/la-madravilla/'), song);
  assert.equal(songPath(song), '/pecado-original/la-madravilla');
  assert.equal(songPath({...song,title:'Otro título'}), songPath(song));
  assert.equal(song.sources.mp3,'https://audio.jorecamilo.com/el-pecado-original/Madravilla.mp3');
  for (const path of ['/pecado-original', '/pecado-original.html', '/pecado-original/desconocida', '/otra/la-madravilla']) {
    assert.equal(songFromPath(path),null);
  }
  assert.equal(albumSongs.filter(song=>song.slug).length,1);
  assert.ok(albumSongs.filter(song=>!song.title).every(song=>song.slug===null && song.sources===null));
});

test('Every configured permanent link has a production rewrite and a slash redirect', async () => {
  const rules=await readFile(new URL('../public/_redirects',import.meta.url),'utf8');
  for (const song of albumSongs.filter(song=>song.slug)) {
    assert.ok(rules.includes(`${songPath(song)} /pecado-original 200`));
    assert.ok(rules.includes(`${songPath(song)}/ ${songPath(song)} 301`));
  }
});
