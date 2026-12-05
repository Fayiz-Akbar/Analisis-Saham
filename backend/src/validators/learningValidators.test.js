import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  uuidIdParamSchema,
  idOrSlugParamSchema,
  catalogQuerySchema,
  lessonProgressBodySchema,
  moduleProgressBodySchema,
  createNoteBodySchema,
  updateNoteBodySchema,
  quizQuerySchema,
  quizAttemptsQuerySchema,
  submitQuizBodySchema,
} from "./learningValidators.js";

describe("learningValidators", () => {
  it("validates UUID params strictly", () => {
    const ok = uuidIdParamSchema.safeParse({ id: "550e8400-e29b-41d4-a716-446655440000" });
    assert.equal(ok.success, true);

    const bad = uuidIdParamSchema.safeParse({ id: "not-a-uuid" });
    assert.equal(bad.success, false);
  });

  it("validates idOrSlug params and rejects traversal/script chars", () => {
    assert.equal(idOrSlugParamSchema.safeParse({ idOrSlug: "mengenal-saham-bei" }).success, true);
    assert.equal(idOrSlugParamSchema.safeParse({ idOrSlug: "550e8400-e29b-41d4-a716-446655440000" }).success, true);
    assert.equal(idOrSlugParamSchema.safeParse({ idOrSlug: "../etc/passwd" }).success, false);
    assert.equal(idOrSlugParamSchema.safeParse({ idOrSlug: "<script>" }).success, false);
  });

  it("validates catalogQuerySchema defaults and level enum", () => {
    const parsed = catalogQuerySchema.parse({ level: "BEGINNER", search: "lot" });
    assert.equal(parsed.level, "BEGINNER");
    assert.equal(parsed.search, "lot");
    assert.equal(parsed.page, 1);
    assert.equal(parsed.limit, 50);

    assert.equal(catalogQuerySchema.safeParse({ level: "EXPERT" }).success, false);
  });

  it("normalizes lessonProgressBodySchema from status or completed boolean", () => {
    const fromCompleted = lessonProgressBodySchema.parse({ completed: true });
    assert.equal(fromCompleted.status, "COMPLETED");
    assert.equal(fromCompleted.progressPercent, 100);

    const fromUncompleted = lessonProgressBodySchema.parse({ completed: false });
    assert.equal(fromUncompleted.status, "IN_PROGRESS");
    assert.equal(fromUncompleted.progressPercent, 50);

    const fromStatus = lessonProgressBodySchema.parse({ status: "NOT_STARTED", progressPercent: 0 });
    assert.equal(fromStatus.status, "NOT_STARTED");
    assert.equal(fromStatus.progressPercent, 0);
  });

  it("normalizes moduleProgressBodySchema from completed or status", () => {
    assert.deepEqual(moduleProgressBodySchema.parse({ completed: true }), { completed: true });
    assert.deepEqual(moduleProgressBodySchema.parse({ status: "COMPLETED" }), { completed: true });
    assert.deepEqual(moduleProgressBodySchema.parse({ status: "IN_PROGRESS" }), { completed: false });
  });

  it("requires valid UUID lessonId and non-empty content for notes", () => {
    const valid = createNoteBodySchema.safeParse({
      lessonId: "550e8400-e29b-41d4-a716-446655440000",
      title: "Catatan Lot",
      content: "1 lot = 100 lembar",
    });
    assert.equal(valid.success, true);

    assert.equal(
      createNoteBodySchema.safeParse({
        lessonId: "550e8400-e29b-41d4-a716-446655440000",
        content: "   ",
      }).success,
      false
    );

    assert.equal(updateNoteBodySchema.safeParse({}).success, false);
    assert.equal(updateNoteBodySchema.safeParse({ content: "Revisi" }).success, true);
  });

  it("validates quizQuerySchema, quizAttemptsQuerySchema, and submitQuizBodySchema", () => {
    assert.equal(quizQuerySchema.parse({}).shuffle, true);
    assert.equal(quizQuerySchema.parse({ shuffle: "false" }).shuffle, false);
    assert.equal(quizAttemptsQuerySchema.parse({}).limit, 10);
    assert.equal(quizAttemptsQuerySchema.safeParse({ limit: 25 }).success, false);

    const parsedSubmit = submitQuizBodySchema.parse({
      answers: [
        {
          question_id: "550e8400-e29b-41d4-a716-446655440000",
          selectedOption: "B",
        },
      ],
    });
    assert.deepEqual(parsedSubmit.answers, [
      {
        questionId: "550e8400-e29b-41d4-a716-446655440000",
        selectedKey: "B",
      },
    ]);

    assert.equal(submitQuizBodySchema.safeParse({ answers: [] }).success, false);
    assert.equal(
      submitQuizBodySchema.safeParse({
        answers: [{ questionId: "550e8400-e29b-41d4-a716-446655440000" }],
      }).success,
      false
    );
  });
});
