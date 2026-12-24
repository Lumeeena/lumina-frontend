import { readFileSync } from "node:fs";
import { buildSchema, parse, validate } from "graphql";
import { describe, expect, it } from "vitest";
import { QUERY_EXAMPLES } from "./queries";

const schemaText = readFileSync(
  new URL("../graphql/schema.graphql", import.meta.url),
  "utf8",
);
const schema = buildSchema(schemaText);

describe("GraphQL query examples", () => {
  it("validates every exported query against the backend schema", () => {
    expect(QUERY_EXAMPLES.length).toBeGreaterThan(0);

    for (const { name, query } of QUERY_EXAMPLES) {
      const errors = validate(schema, parse(query));
      expect(errors, `${name} must match graphql/schema.graphql`).toEqual([]);
    }
  });

  it("fails validation when a selected schema field is removed", () => {
    const changedSchemaText = schemaText.replace("  feeCharged: String!", "");
    expect(changedSchemaText).not.toBe(schemaText);

    const changedSchema = buildSchema(changedSchemaText);
    const errors = QUERY_EXAMPLES.flatMap(({ query }) =>
      validate(changedSchema, parse(query)),
    );

    expect(
      errors.some((error) =>
        error.message.includes('Cannot query field "feeCharged"'),
      ),
    ).toBe(true);
  });
});
