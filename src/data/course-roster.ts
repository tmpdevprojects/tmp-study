import rawCourseRoster from './course-roster.json';
import type { CourseRosterEntry } from './course-identity';

/** Seven verified-board course identities; provisional Cambridge mappings are deliberately excluded. */
export const COURSE_PACKS = rawCourseRoster as CourseRosterEntry[];
