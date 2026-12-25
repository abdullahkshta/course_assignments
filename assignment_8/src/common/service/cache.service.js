import { client } from "../../db/redis.connection.js";

export const set = async ({ key, value, ttl }) => {
  if (typeof value != "string") {
    value = JSON.stringify(value);
  }
  return await client.set(key, value, {
    expiration: { type: "EX", value: ttl },
  });
};
export const get = async ({ key }) => {
  try {
    return JSON.parse(await client.get(key));
  } catch {
    return await client.get(key);
  }
};
export const ttl = async ({ key }) => {
  return await client.ttl(key);
};
export const resetTTL = async ({ key, ttl }) => {
  return await client.expire(key, ttl);
};
export const exists = async ({ key }) => {
  return await client.exists(key);
};
export const dele = async ({ key }) => {
  return await client.del(key);
};
export const keys = async ({ prefix }) => {
  return await client.keys(`${prefix}*`);
};
export const delByPrefix = async ({ prefix }) => {
  const keysToDelete = await keys({ prefix });
  if (!keysToDelete.length) return 0;
  return await client.del(keysToDelete);
};
export const encrBy = async ({ key, value = 1 }) => {
  return await client.incrBy(key, value);
};
