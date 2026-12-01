export type CourseIdentity = {
  boardId: string;
  qualification: string;
  subjectId: string;
  courseVariantId: string;
  scienceRoute: string;
  tier: string;
  trackId: string;
};

export type CourseRosterEntry = CourseIdentity & {
  key: string;
  courseVariant: string;
  courseCodes: string[];
  trackLabel: string;
  topics: string[];
  scopeStatuses: string[];
  confidenceNotes: string[];
  sourceUrls: string[];
};

export function qualificationSlug(qualification: string): string {
  return qualification.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Exact public-bank key contract used in the audited roster CSV. */
export function courseBankKey(identity: CourseIdentity): string {
  return [
    identity.boardId,
    qualificationSlug(identity.qualification),
    identity.subjectId,
    identity.courseVariantId,
    identity.trackId,
  ].join(':');
}

/** Progress and AI state include independent route/tier dimensions as well as the bank key. */
export function courseProgressKey(identity: CourseIdentity): string {
  return [
    courseBankKey(identity),
    identity.scienceRoute || 'no-route',
    identity.tier || 'no-tier',
  ].join(':');
}

export function studyProgressKey(identity: CourseIdentity, topic: string): string {
  return `${courseProgressKey(identity)}:${topic}`;
}

export function sameCourseIdentity(left: CourseIdentity, right: CourseIdentity): boolean {
  return courseBankKey(left) === courseBankKey(right)
    && left.scienceRoute === right.scienceRoute
    && left.tier === right.tier;
}
