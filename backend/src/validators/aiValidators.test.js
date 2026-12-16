import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  askTutorBodySchema,
  knowledgeLessonParamSchema,
  knowledgeSearchQuerySchema,
  parseWithAiSchema,
} from "./aiValidators.js";

describe("aiValidators", () => {
  it("normalizes Branch 4 contract fields (question, current_module_slug, context_text)", () => {
    const parsed = parseWithAiSchema(askTutorBodySchema, {
      question: "  Apa maksud dari rasio DER 1.5x?  ",
      current_module_slug: "valuasi-per-pbv-dan-solvabilitas-der",
      context_text: "  Ringkasan rasio solvabilitas perusahaan non-keuangan. ",
    });

    assert.equal(parsed.question, "Apa maksud dari rasio DER 1.5x?");
    assert.equal(parsed.lessonSlug, "valuasi-per-pbv-dan-solvabilitas-der");
    assert.equal(
      parsed.contextText,
      "Ringkasan rasio solvabilitas perusahaan non-keuangan."
    );
  });

  it("rejects too-short questions and invalid slug characters", () => {
    assert.throws(
      () => parseWithAiSchema(askTutorBodySchema, { question: "hi" }),
      /minimal 3 karakter/i
    );
    assert.throws(
      () =>
        parseWithAiSchema(askTutorBodySchema, {
          question: "Apa itu PER?",
          current_module_slug: "../etc/passwd",
        }),
      /tidak valid/i
    );
  });

  it("validates knowledgeLessonParamSchema and knowledgeSearchQuerySchema bounds", () => {
    const param = parseWithAiSchema(knowledgeLessonParamSchema, {
      lessonId: "mengenal-saham-dan-lot",
    });
    assert.equal(param.lessonId, "mengenal-saham-dan-lot");

    const query = parseWithAiSchema(knowledgeSearchQuerySchema, {
      q: "DER",
      limit: "8",
    });
    assert.equal(query.q, "DER");
    assert.equal(query.limit, 8);

    assert.throws(
      () => parseWithAiSchema(knowledgeSearchQuerySchema, { limit: "99" }),
      /maksimal 20/i
    );
  });
});
