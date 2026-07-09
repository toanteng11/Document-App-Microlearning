import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { buildSchema, printSchema } from "graphql";
import { typeDefs } from "../graphql/typeDefs";

const outputPath = resolve(process.cwd(), process.argv[2] ?? "artifacts/graphql/schema.graphql");
const schema = buildSchema(typeDefs);
const schemaText = `${printSchema(schema)}\n`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, schemaText, "utf8");

console.log(
  JSON.stringify(
    {
      status: "ok",
      outputPath,
      bytes: Buffer.byteLength(schemaText, "utf8")
    },
    null,
    2
  )
);
