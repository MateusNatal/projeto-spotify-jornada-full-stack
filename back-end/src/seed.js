// Popula o MongoDB com os dados de /data. Pode rodar quantas vezes quiser:
// cada documento é atualizado pelo seu "id", sem duplicar.
import { MongoClient } from "mongodb";
import { loadSeedData } from "./repository.js";

const { MONGODB_URI, MONGODB_DB = "sintonia" } = process.env;

if (!MONGODB_URI) {
  console.error("Defina MONGODB_URI no arquivo back-end/.env (veja .env.example).");
  process.exit(1);
}

const upsertAll = (collection, docs) =>
  collection.bulkWrite(
    docs.map((doc) => ({
      replaceOne: { filter: { id: doc.id }, replacement: doc, upsert: true },
    })),
  );

const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  const db = client.db(MONGODB_DB);
  const { artists, songs } = await loadSeedData();

  await db.collection("artists").createIndex({ id: 1 }, { unique: true });
  await db.collection("songs").createIndex({ id: 1 }, { unique: true });
  await db.collection("songs").createIndex({ artistId: 1 });

  await upsertAll(db.collection("artists"), artists);
  await upsertAll(db.collection("songs"), songs);
  console.log(`Seed concluído: ${artists.length} artistas, ${songs.length} músicas.`);
} finally {
  await client.close();
}
