import { describe, it } from "node:test";
import assert from "node:assert/strict";
import learningRoutes from "./learningRoutes.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
} from "../middleware/authMiddleware.js";

const getRouteHandlers = (method, path) => {
  const layer = learningRoutes.stack.find(
    (entry) =>
      entry.route &&
      entry.route.path === path &&
      entry.route.methods[method.toLowerCase()]
  );
  assert.ok(layer, `Expected route ${method.toUpperCase()} ${path} to exist`);
  return layer.route.stack.map((s) => s.handle);
};

describe("learningRoutes authentication gating", () => {
  it("allows guest browsing on catalog and lesson preview routes with optionalAuthenticateToken only", () => {
    const publicOrPreviewRoutes = [
      ["get", "/"],
      ["get", "/courses"],
      ["get", "/courses/:courseId/lessons"],
      ["get", "/modules"],
      ["get", "/lessons/:idOrSlug"],
      ["get", "/lessons/:idOrSlug/content"],
    ];

    for (const [method, path] of publicOrPreviewRoutes) {
      const handlers = getRouteHandlers(method, path);
      assert.equal(
        handlers.includes(optionalAuthenticateToken),
        true,
        `${method.toUpperCase()} ${path} should use optionalAuthenticateToken`
      );
      assert.equal(
        handlers.includes(authenticateToken),
        false,
        `${method.toUpperCase()} ${path} must NOT block guest catalog or free preview`
      );
    }
  });

  it("enforces authenticateToken on all protected module detail, progress, notes, and quiz routes", () => {
    const protectedRoutes = [
      ["get", "/modules/:idOrSlug"],
      ["post", "/lessons/:id/progress"],
      ["post", "/modules/:id/progress"],
      ["get", "/modules/:id/quiz"],
      ["post", "/modules/:id/quiz/submit"],
      ["get", "/modules/:id/quiz/attempts"],
      ["get", "/notes"],
      ["post", "/notes"],
      ["put", "/notes/:id"],
      ["delete", "/notes/:id"],
    ];

    for (const [method, path] of protectedRoutes) {
      const handlers = getRouteHandlers(method, path);
      assert.equal(
        handlers.includes(authenticateToken),
        true,
        `${method.toUpperCase()} ${path} must enforce authenticateToken`
      );
    }
  });
});
