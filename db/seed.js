import db from "#db/client";
import bcrypt from "bcrypt";

import { createUser } from "#db/queries/users";
import { createPlaylist } from "#db/queries/playlists";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import { createTrack } from "#db/queries/tracks";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  for (let i = 1; i <= 20; i++) {
    await createTrack(`Track ${i}`, i * 50000);
  }

  const hash = await bcrypt.hash("password123", 10);
  const user1 = await createUser("user1", hash);
  const user2 = await createUser("user2", hash);

  const users = [user1, user2];

  const playlists = [];
  for (let i = 1; i <= 10; i++) {
    const owner = users[i % users.length];
    const playlist = await createPlaylist(
      `Playlist ${i}`,
      "lorem ipsum playlist description",
      owner.id
    );
    playlists.push(playlist);
  }

  const user1Playlist = playlists.find((p) => p.user_id === user1.id);
  const user2Playlist = playlists.find((p) => p.user_id === user2.id);

  for (let t = 1; t <= 5; t++) {
    await createPlaylistTrack(user1Playlist.id, t);
  }

  for (let t = 6; t <= 10; t++) {
    await createPlaylistTrack(user2Playlist.id, t);
  }

  for (let i = 1; i <= 15; i++) {
    const playlist = playlists[i % playlists.length];
    const trackId = ((i - 1) % 20) + 1;

    const isUser1Dup =
      playlist.id === user1Playlist.id && trackId >= 1 && trackId <= 5;
    const isUser2Dup =
      playlist.id === user2Playlist.id && trackId >= 6 && trackId <= 10;

    if (isUser1Dup || isUser2Dup) continue;

    await createPlaylistTrack(playlist.id, trackId);
  }
}
