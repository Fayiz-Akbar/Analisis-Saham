/**
 * Unified Full-Document Undo/Redo History Helpers untuk LearningContentStudio.
 * Menyimpan snapshot utuh seluruh properti materi (judul, ringkasan, tingkat,
 * durasi, status, metadata trust, tujuan pembelajaran, isi dokumen HTML, dan
 * referensi otoritatif) agar setiap aksi edit apa pun dapat di-Undo dan di-Redo.
 */

const cloneSafe = (val, fallback) => {
  if (val === undefined || val === null) return fallback;
  try {
    return JSON.parse(JSON.stringify(val));
  } catch {
    return fallback;
  }
};

export function createDocumentSnapshot({
  title = "",
  summary = "",
  level = "BEGINNER",
  estimatedMinutes = 5,
  status = "PUBLISHED",
  submoduleTitle = "Materi Utama",
  editorialMeta = {},
  learningObjectives = [],
  references = [],
  bodyHtml = "",
} = {}) {
  return {
    title: String(title ?? ""),
    summary: String(summary ?? ""),
    level: String(level || "BEGINNER"),
    estimatedMinutes: String(estimatedMinutes ?? 5),
    status: String(status || "PUBLISHED"),
    submoduleTitle: String(submoduleTitle ?? ""),
    editorialMeta: cloneSafe(editorialMeta, {}),
    learningObjectives: cloneSafe(
      Array.isArray(learningObjectives) ? learningObjectives : [],
      []
    ),
    references: cloneSafe(Array.isArray(references) ? references : [], []),
    bodyHtml: String(bodyHtml ?? ""),
  };
}

export function areDocumentSnapshotsEqual(a, b) {
  if (!a || !b) return false;
  return (
    a.title === b.title &&
    a.summary === b.summary &&
    a.level === b.level &&
    a.estimatedMinutes === b.estimatedMinutes &&
    a.status === b.status &&
    a.submoduleTitle === b.submoduleTitle &&
    a.bodyHtml === b.bodyHtml &&
    JSON.stringify(a.editorialMeta) === JSON.stringify(b.editorialMeta) &&
    JSON.stringify(a.learningObjectives) === JSON.stringify(b.learningObjectives) &&
    JSON.stringify(a.references) === JSON.stringify(b.references)
  );
}

export function pushHistorySnapshot(stack = [], currentIndex = -1, rawSnapshot, maxEntries = 80) {
  const snapshot = createDocumentSnapshot(rawSnapshot);
  const safeIndex = Math.min(currentIndex, stack.length - 1);

  if (safeIndex >= 0 && areDocumentSnapshotsEqual(stack[safeIndex], snapshot)) {
    return { stack, index: safeIndex, changed: false };
  }

  const nextStack = stack.slice(0, safeIndex + 1);
  nextStack.push(snapshot);
  if (nextStack.length > maxEntries) {
    nextStack.shift();
  }
  return {
    stack: nextStack,
    index: nextStack.length - 1,
    changed: true,
  };
}

export function stepHistoryUndo(stack = [], currentIndex = -1) {
  if (!Array.isArray(stack) || currentIndex <= 0) return null;
  const nextIndex = currentIndex - 1;
  return {
    index: nextIndex,
    snapshot: createDocumentSnapshot(stack[nextIndex]),
  };
}

export function stepHistoryRedo(stack = [], currentIndex = -1) {
  if (!Array.isArray(stack) || currentIndex < 0 || currentIndex >= stack.length - 1) {
    return null;
  }
  const nextIndex = currentIndex + 1;
  return {
    index: nextIndex,
    snapshot: createDocumentSnapshot(stack[nextIndex]),
  };
}
