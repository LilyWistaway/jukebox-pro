import express from "express";
const router = express.Router();
export default router;

import requireUser from "#middleware/requireUser";
import {
  getTracks,
  getTrackById,
  getPlaylistsByTrackIdAndUserId,
} from "#db/queries/tracks";

// GET /tracks
router.get("/", async (req, res) => {
  const tracks = await getTracks();
  res.send(tracks);
});

// GET /tracks/:id
router.get("/:id", async (req, res) => {
  const track = await getTrackById(req.params.id);
  if (!track) return res.status(404).send("Track not found.");
  res.send(track);
});

// GET /tracks/:id/playlists (protected)
router.get("/:id/playlists", requireUser, async (req, res) => {
  const trackId = Number(req.params.id);
  if (!Number.isInteger(trackId))
    return res.status(400).send("Invalid track id.");

  const track = await getTrackById(trackId);
  if (!track) return res.status(404).send("Track not found.");

  const playlists = await getPlaylistsByTrackIdAndUserId(trackId, req.user.id);
  res.status(200).send(playlists);
});
