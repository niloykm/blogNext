import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/config/db";
import EmailModel from "@/lib/models/EmailModel";

const DATA_DIR = path.join(process.cwd(), "data");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");

const globalForSubscribers = globalThis;
if (!globalForSubscribers.__subscriberFileMutex) {
  globalForSubscribers.__subscriberFileMutex = Promise.resolve();
}

function withFileLock(fn) {
  const next = globalForSubscribers.__subscriberFileMutex.then(fn, fn);
  globalForSubscribers.__subscriberFileMutex = next.catch(() => {});
  return next;
}

async function tryConnectMongo() {
  if (!process.env.MONGODB_URI) return false;
  try {
    await connectDB();
    return true;
  } catch {
    return false;
  }
}

async function readLocalSubscribers() {
  try {
    const raw = await fs.readFile(SUBSCRIBERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function writeLocalSubscribers(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = path.join(
    DATA_DIR,
    `subscribers.tmp.${process.pid}.${crypto.randomUUID()}.json`
  );
  await fs.writeFile(tempPath, JSON.stringify(list, null, 2), "utf8");
  await fs.rename(tempPath, SUBSCRIBERS_FILE);
}

export async function subscribeEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  const mongoReady = await tryConnectMongo();

  if (mongoReady) {
    const existing = await EmailModel.findOne({ email: normalized }).lean();
    if (existing) {
      return { alreadySubscribed: true, dataSource: "database" };
    }
    try {
      await EmailModel.create({ email: normalized });
      return { alreadySubscribed: false, dataSource: "database" };
    } catch (err) {
      if (err?.code === 11000) {
        return { alreadySubscribed: true, dataSource: "database" };
      }
      throw err;
    }
  }

  return withFileLock(async () => {
    const list = await readLocalSubscribers();
    if (list.some((item) => item.email === normalized)) {
      return { alreadySubscribed: true, dataSource: "local-json" };
    }
    const next = [
      {
        _id: new mongoose.Types.ObjectId().toString(),
        email: normalized,
        date: new Date().toISOString(),
      },
      ...list,
    ];
    await writeLocalSubscribers(next);
    return { alreadySubscribed: false, dataSource: "local-json" };
  });
}

export async function listSubscribers() {
  const mongoReady = await tryConnectMongo();
  if (mongoReady) {
    const emails = await EmailModel.find({}).sort({ date: -1 }).lean();
    return emails.map((e) => ({
      _id: String(e._id),
      email: e.email,
      date: e.date ? new Date(e.date).toISOString() : new Date().toISOString(),
    }));
  }
  return readLocalSubscribers();
}

export async function deleteSubscriber(id) {
  const mongoReady = await tryConnectMongo();
  if (mongoReady) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const deleted = await EmailModel.findByIdAndDelete(id).lean();
    return deleted || null;
  }

  return withFileLock(async () => {
    const list = await readLocalSubscribers();
    const exists = list.some((item) => item._id === id);
    if (!exists) return null;
    const remaining = list.filter((item) => item._id !== id);
    await writeLocalSubscribers(remaining);
    return { _id: id };
  });
}
