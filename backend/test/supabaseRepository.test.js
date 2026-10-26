import test from "node:test";
import assert from "node:assert/strict";
import { SupabaseAssetRepository } from "../src/repositories/supabaseAssetRepository.js";

function makeClient(results) {
  const calls = [];
  return {
    calls,
    client: {
      from(table) {
        calls.push(["from", table]);
        const query = {
          select(columns) { calls.push(["select", columns]); return query; },
          order(...args) { calls.push(["order", ...args]); return Promise.resolve(results.shift()); },
          eq(...args) { calls.push(["eq", ...args]); return query; },
          insert(row) { calls.push(["insert", row]); return query; },
          update(row) { calls.push(["update", row]); return query; },
          delete() { calls.push(["delete"]); return query; },
          single() { return Promise.resolve(results.shift()); },
          maybeSingle() { return Promise.resolve(results.shift()); },
        };
        return query;
      },
    },
  };
}

const dbAsset = {
  id: "VA-1449", name: "North community hand pump", category_id: "water",
  description: "A maintained hand pump serving the northern hamlet.", village_id: "sundarpur",
  villages: { name: "Sundarpur" }, address: "North lane", latitude: 26.85,
  longitude: 80.95, status: "good", photo_url: null,
};

test("Supabase repository maps rows to the existing API asset contract", async () => {
  const { client } = makeClient([{ data: [dbAsset], error: null }]);
  const repository = new SupabaseAssetRepository({ supabaseUrl: "https://unit.supabase.co", supabasePublishableKey: "sb_publishable_test" }, { clientFactory: () => client });
  assert.deepEqual(await repository.list(), [{
    id: "VA-1449", name: dbAsset.name, category: "water", description: dbAsset.description,
    village: "sundarpur", villageName: "Sundarpur", address: "North lane",
    latitude: 26.85, longitude: 80.95, status: "good", photo: null,
  }]);
});

test("Supabase repository translates API fields and keeps IDs database-generated", async () => {
  const { client, calls } = makeClient([{ data: dbAsset, error: null }]);
  const repository = new SupabaseAssetRepository({ supabaseUrl: "https://unit.supabase.co", supabasePublishableKey: "sb_publishable_test" }, { clientFactory: () => client });
  const result = await repository.create({
    id: "SHOULD_NOT_BE_USED", name: dbAsset.name, category: "water", description: dbAsset.description,
    village: "sundarpur", villageName: "Sundarpur", address: "North lane",
    latitude: 26.85, longitude: 80.95, status: "good", photo: null,
  });
  assert.equal(result.id, "VA-1449");
  assert.deepEqual(calls.find(([method]) => method === "insert")[1], {
    name: dbAsset.name, category_id: "water", description: dbAsset.description,
    village_id: "sundarpur", address: "North lane", latitude: 26.85,
    longitude: 80.95, status: "good", photo_url: null,
  });
});

test("Supabase provider errors do not leak database details", async () => {
  const { client } = makeClient([{ data: null, error: { code: "XX000", message: "private database detail" } }]);
  const repository = new SupabaseAssetRepository({ supabaseUrl: "https://unit.supabase.co", supabasePublishableKey: "sb_publishable_test" }, { clientFactory: () => client });
  await assert.rejects(repository.list(), { message: "Supabase asset list failed." });
});
