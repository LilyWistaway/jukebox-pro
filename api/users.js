import express from "express";
import bcrypt from "bcrypt";

import requireBody from "#middleware/requireBody";
import { createToken } from "#utils/jwt";
import { createUser, getUserByUsername } from "#db/queries/users";

const router = express.Router();
export default router;

const SALT_ROUNDS = 10;

router.post(
  "/register",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;

      const hashed = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await createUser(username, hashed);

      const token = createToken({ id: user.id });
      res.status(201).send(token);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;

      const user = await getUserByUsername(username);
      if (!user) return res.status(400).send("Invalid credentials.");

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(400).send("Invalid credentials.");

      const token = createToken({ id: user.id });
      res.status(200).send(token);
    } catch (err) {
      next(err);
    }
  }
);
