import { t as setOutput } from "./utils-DQae65qb.mjs";
//#region node_modules/.pnpm/@unveil+identity@3.3.1/node_modules/@unveil/identity/dist/providers/github.mjs
const TYPES = /* @__PURE__ */ new Map([
	["PushEvent", "push"],
	["CreateEvent", "create"],
	["DeleteEvent", "delete"],
	["ForkEvent", "fork"],
	["WatchEvent", "star"],
	["IssuesEvent", "issue"],
	["IssueCommentEvent", "issue-comment"],
	["PullRequestEvent", "pull-request"],
	["PullRequestReviewEvent", "review"],
	["PullRequestReviewCommentEvent", "review-comment"],
	["PullRequestReviewThreadEvent", "review-thread"],
	["CommitCommentEvent", "commit-comment"],
	["ReleaseEvent", "release"],
	["MemberEvent", "member"],
	["PublicEvent", "public"],
	["GollumEvent", "wiki"],
	["DiscussionEvent", "discussion"],
	["SponsorshipEvent", "sponsorship"]
]);
function isBotType(type) {
	return typeof type === "string" && type.toLowerCase() === "bot";
}
/**
* The GitHub App that posted this event's issue or comment for the account.
* GitHub names it in `performed_via_github_app`. A comment event also carries
* its issue, which someone else may have opened, so only the comment's app
* counts there. For issues, only opening one is posting it.
*/
function appSlugOf(event) {
	const payload = event.payload;
	if (event.type === "IssueCommentEvent") return payload?.comment?.performed_via_github_app?.slug ?? void 0;
	if (event.type === "IssuesEvent" && payload?.action === "opened") return payload?.issue?.performed_via_github_app?.slug ?? void 0;
}
/** Turn one GitHub event into the shape `classify` reads. */
function fromGitHubEvent(event, login) {
	const type = event.type ?? "";
	const payload = event.payload;
	const pr = payload?.pull_request;
	const isAuthor = (pr?.head?.repo?.url?.toLowerCase() ?? "").includes(`/repos/${login.toLowerCase()}/`);
	return {
		type: TYPES.get(type) ?? type,
		at: event.created_at ?? "",
		repo: event.repo?.name ?? "",
		action: payload?.action,
		ref: payload?.ref_type ? {
			type: payload.ref_type,
			name: payload.ref ?? void 0
		} : void 0,
		issue: payload?.issue ? { title: payload.issue.title } : void 0,
		pullRequest: pr ? {
			number: pr.number,
			isAuthor
		} : void 0,
		actorIsApp: isBotType(event.actor?.type),
		viaApp: appSlugOf(event),
		source: event
	};
}
/**
* Turn GitHub API responses into the input `classify` takes.
*
* @example
* classify(fromGitHub({ user, events }));
*/
function fromGitHub({ user, events }) {
	return {
		account: {
			login: user.login,
			createdAt: user.created_at,
			publicRepos: user.public_repos,
			isApp: isBotType(user.type),
			id: user.id === void 0 ? void 0 : String(user.id),
			name: user.name,
			bio: user.bio,
			avatarUrl: user.avatar_url,
			url: user.html_url,
			followers: user.followers,
			following: user.following
		},
		events: events.map((event) => fromGitHubEvent(event, user.login)),
		eventCap: 300
	};
}
//#endregion
//#region node_modules/.pnpm/@unveil+identity@3.3.1/node_modules/@unveil/identity/dist/analyze-DLKJoVYA.mjs
const CONFIG = {
	THRESHOLD_HUMAN: 70,
	THRESHOLD_SUSPICIOUS: 50,
	EXTRA_FLAG_WEIGHT: .25,
	MIN_EVENTS_FOR_CLASSIFICATION: 10,
	CONFIDENCE_FULL_EVENTS: 60,
	CONFIDENCE_FULL_SPAN_DAYS: 30,
	CONFIDENCE_MIN_FOR_RESULT: .35,
	TZ_MIN_EVENTS: 20,
	TZ_LOCAL_ACTIVITY_CENTER: 14,
	TZ_MIN_CONFIDENCE: .15,
	AGE_NEW_ACCOUNT: 30,
	AGE_YOUNG_ACCOUNT: 90,
	POINTS_NEW_ACCOUNT: 20,
	POINTS_YOUNG_ACCOUNT: 10,
	DORMANCY_INFERRED_MIN_AGE_DAYS: 365,
	DORMANCY_INFERRED_MAX_SPAN_DAYS: 21,
	DORMANCY_INFERRED_MAX_REPOS: 2,
	POINTS_DORMANT_REACTIVATION: 30,
	MIN_EVENTS_FOR_ANALYSIS: 10,
	FORKS_EXTREME: 8,
	FORKS_HIGH: 5,
	FORKS_SURGE_SEVERE: 20,
	FORKS_SURGE_EXTREME_HIGH: 35,
	POINTS_FORK_SURGE: 51,
	POINTS_FORK_SURGE_SEVERE: 70,
	POINTS_FORK_SURGE_EXTREME_HIGH: 85,
	POINTS_MULTIPLE_FORKS: 26,
	FORKS_SURGE_48H: 18,
	FORKS_SURGE_72H: 25,
	POINTS_FORK_SURGE_48H: 65,
	POINTS_FORK_SURGE_72H: 75,
	FORKS_PER_DAY_HIGH: 8,
	FORK_RATE_MIN_SPAN_DAYS: 3,
	POINTS_FORKS_PER_DAY_HIGH: 55,
	CONSECUTIVE_FORK_DAYS: 6,
	POINTS_CONSECUTIVE_FORK_DAYS: 40,
	FORK_COMBINED_ACTIVITY_MIN: 12,
	FORK_COMBINED_BRANCHES: 6,
	FORK_COMBINED_PRS: 8,
	FORK_COMBINED_MAX_PRS_PER_BRANCH: 2,
	POINTS_FORK_COMBINED_ACTIVITY: 60,
	FORK_REPO_DIVERSITY_HIGH: 15,
	FORK_SCATTER_VOLUME_RAMP: [
		[15, 8],
		[20, 15],
		[30, 25],
		[60, 35]
	],
	FORK_SCATTER_SPEED_RAMP: [
		[4, 0],
		[7, 10],
		[14, 15],
		[28, 20]
	],
	FORK_SCATTER_INTENSITY_RAMP: [
		[7, 0],
		[10, 5],
		[20, 10],
		[40, 15]
	],
	HOURS_PER_DAY_INHUMAN: 16,
	MARATHON_HOUR_EVENNESS_MIN: .8,
	CONSECUTIVE_INHUMAN_DAYS_EXTREME: 3,
	FREQUENT_MARATHON_DAYS: 5,
	POINTS_NONSTOP_ACTIVITY: 40,
	POINTS_FREQUENT_MARATHON: 25,
	REPO_SPREAD_EXTREME: 30,
	REPO_SPREAD_HIGH: 20,
	POINTS_EXTREME_REPO_SPREAD_YOUNG: 30,
	POINTS_WIDE_REPO_SPREAD_YOUNG: 15,
	PRS_TODAY_EXTREME: 15,
	PRS_WEEK_HIGH: 20,
	POINTS_PR_BURST: 20,
	POINTS_HIGH_PR_FREQUENCY: 15,
	PRS_DAY_EXTREME: 30,
	POINTS_PRS_DAY_EXTREME: 45,
	PRS_WEEK_EXTREME: 100,
	POINTS_PRS_WEEK_EXTREME: 50,
	PRS_WEEK_VERY_HIGH: 50,
	POINTS_PRS_WEEK_VERY_HIGH: 40,
	PR_REPOS_DAY_HIGH: 20,
	PR_REPOS_DAY_EXTREME: 30,
	POINTS_PR_REPOS_DAY_HIGH: 51,
	POINTS_PR_REPOS_DAY_EXTREME: 60,
	PRS_SPAM_VOLUME: 50,
	REPOS_SPAM_SPREAD: 15,
	PRS_SPAM_DENSITY_PER_WEEK: 15,
	PRS_SPAM_ROLLING_30DAYS: 60,
	POINTS_PR_SPAM_DISTRIBUTED: 45,
	PRS_SPAM_ROLLING_30DAYS_EXTREME: 90,
	POINTS_PR_SPAM_DISTRIBUTED_EXTREME: 55,
	EXTERNAL_PRS_MIN: 15,
	PERSONAL_REPOS_LOW: 5,
	POINTS_PR_ONLY_CONTRIBUTOR: 20,
	FOREIGN_RATIO_HIGH: .95,
	POINTS_NO_PERSONAL_ACTIVITY: 30,
	POINTS_EXTERNAL_FOCUS: 20,
	ZERO_REPOS_MIN_EVENTS: 20,
	HOME_OWNER_MIN_SHARE: .5,
	POINTS_ZERO_REPOS_ACTIVE: 20,
	YOUNG_PRS_PER_DAY_HIGH: 4,
	YOUNG_PRS_PER_DAY_EXTREME: 7.5,
	POINTS_YOUNG_PR_VOLUME_HIGH: 20,
	POINTS_YOUNG_PR_VOLUME_EXTREME: 35,
	YOUNG_PRS_PER_DAY_SEVERE: 20,
	POINTS_YOUNG_PR_VOLUME_SEVERE: 45,
	TIGHT_COMMIT_SECONDS: 600,
	TIGHT_COMMIT_THRESHOLD_GLOBAL: 70,
	POINTS_TIGHT_BURST: 25,
	CREATE_EVENTS_MIN: 5,
	CREATE_BURST_EXTREME: 16,
	CREATE_BURST_HIGH: 8,
	POINTS_CREATE_BURST_EXTREME: 35,
	POINTS_CREATE_BURST_HIGH: 25,
	HOURS_ACTIVE_EXTREME: 21,
	EVENTS_PER_HOUR_MIN: 2,
	REST_GAP_MIN_HOURS: 3,
	REST_GAP_NONE_HOURS: 1,
	POINTS_24_7_ACTIVITY: 25,
	POINTS_24_7_NO_REST: 38,
	AGE_ESTABLISHED_ACCOUNT: 1e3,
	DIVERSITY_MAX_EVENT_TYPES: 3,
	DIVERSITY_MAX_ENTROPY: .8,
	POINTS_LOW_DIVERSITY: 20,
	ISSUE_COMMENT_SPAM_WINDOW_MINUTES: 2,
	ISSUE_COMMENT_SPRAY_EXTREME: 15,
	ISSUE_COMMENT_SPRAY_HIGH: 10,
	ISSUE_COMMENT_MIN_FOR_SPRAY: 10,
	POINTS_ISSUE_COMMENT_SPRAY_EXTREME: 40,
	POINTS_ISSUE_COMMENT_SPRAY_HIGH: 30,
	PR_COMMENT_SPAM_WINDOW_MINUTES: 2,
	PR_COMMENT_SPRAY_EXTREME: 12,
	PR_COMMENT_SPRAY_HIGH: 8,
	PR_COMMENT_MIN_FOR_SPRAY: 8,
	POINTS_PR_COMMENT_SPRAY_EXTREME: 38,
	POINTS_PR_COMMENT_SPRAY_HIGH: 28,
	BRANCH_PR_TIME_WINDOW_SECONDS: 90,
	BRANCH_PR_PATTERN_MIN_PAIRS: 8,
	BRANCH_PR_PATTERN_MIN_PAIRS_ESTABLISHED: 15,
	BRANCH_PR_FORK_MIN_PAIRS_ESTABLISHED: 10,
	BRANCH_PR_PATTERN_RATIO_MIN: .65,
	BRANCH_PR_PATTERN_RATIO_MIN_ESTABLISHED: .8,
	BRANCH_PR_COUNT_RATIO_MIN: .65,
	POINTS_BRANCH_PR_AUTOMATION: 35,
	RAPID_PR_MAX_GAP_SECONDS: 90,
	RAPID_PR_SPAM_MIN_PRS: 4,
	RAPID_PR_SPAM_MIN_PRS_ESTABLISHED: 6,
	POINTS_RAPID_PR_SPAM: 40,
	CLOSED_PR_SPAM_MIN: 5,
	CLOSED_PR_SPAM_MIN_ESTABLISHED: 8,
	SELF_CLOSED_MAX_MINUTES: 10,
	SELF_CLOSED_OWNER_SPREAD: 3,
	CLOSED_PR_VOLUME_HIGH: 25,
	CLOSED_PR_VOLUME_EXTREME: 100,
	POINTS_CLOSED_PR_SPAM: 35,
	POINTS_CLOSED_PR_SPAM_HIGH: 55,
	POINTS_CLOSED_PR_SPAM_EXTREME: 75,
	LIMITED_ENGAGEMENT_MIN_PRS: 3,
	POINTS_LIMITED_ENGAGEMENT: 25,
	WATCH_SPAM_MIN_EVENTS: 10,
	WATCH_SPAM_WINDOW_HOURS: 24,
	WATCH_SPAM_REPOS_HIGH: 20,
	WATCH_SPAM_REPOS_EXTREME: 50,
	POINTS_WATCH_SPAM_HIGH: 20,
	POINTS_WATCH_SPAM_EXTREME: 35,
	COMMENT_BEFORE_PR_VERY_FAST_MINUTES: 5,
	COMMENT_BEFORE_PR_VERY_FAST_MIN_REPOS: 2,
	POINTS_COMMENT_BEFORE_PR_VERY_FAST: 30,
	BOUNTY_CAMPAIGN_MIN_OWNERS: 3,
	BOUNTY_REPO_MIN_PRS: 3,
	BOUNTY_REPO_RATIO_HIGH: .75,
	BOUNTY_REPO_RATIO_LOW: .4,
	BOUNTY_REPO_MERGE_RATE_CLEAN: .5,
	BOUNTY_MULTIPLIER_HIGH: 1.3,
	BOUNTY_MULTIPLIER_LOW: 1.15,
	AI_BRANCH_MIN: 2,
	POINTS_AI_BRANCH_PREFIX: 0,
	AI_AGENT_APP_MIN_POSTS: 2,
	POINTS_AI_AGENT_APP: 0,
	AI_BRANCHES_DAY_LIGHT: 8,
	AI_BRANCHES_DAY_HEAVY: 16,
	POINTS_AI_BRANCHES_DAY_HEAVY: 30,
	AI_BRANCHES_DAY_EXTREME: 30,
	POINTS_AI_BRANCHES_DAY_EXTREME: 51,
	AI_POSTS_DAY_LIGHT: 40,
	AI_POSTS_DAY_HEAVY: 60,
	POINTS_AI_POSTS_DAY_HEAVY: 30,
	AI_POSTS_DAY_EXTREME: 120,
	POINTS_AI_POSTS_DAY_EXTREME: 51,
	BOUNTY_LABEL_MIN: 3,
	POINTS_BOUNTY_LABEL_INFRA: 25,
	CLOSED_PR_REPO_SPREAD: 3,
	CLOSED_PR_TIME_WINDOW_MINUTES: 60,
	CLOSED_PR_BURST_MIN_REPOS: 2,
	CLOSED_PR_SPIKE_DAY_MIN: 10,
	CLOSED_PR_MIN_DENSITY: 1,
	POINTS_CLOSED_PR_SPAM_BURST_EXTREME: 80,
	POINTS_NO_IDENTITY: 15,
	FOLLOW_RATIO_FOLLOWING_MIN: 50,
	FOLLOW_RATIO_FOLLOWERS_MAX: 5,
	POINTS_FOLLOW_RATIO: 15,
	POINTS_ZERO_FOLLOWERS: 10,
	ZERO_FOLLOWERS_MIN_AGE_DAYS: 90,
	ACTIVITY_DENSITY_HIGH: 8,
	ACTIVITY_DENSITY_EXTREME: 15,
	POINTS_HIGH_ACTIVITY_DENSITY: 15,
	POINTS_EXTREME_ACTIVITY_DENSITY: 25,
	AI_BRANCH_MIN_CREATIONS: 3,
	AI_BRANCH_RATIO_MIN: .5,
	POINTS_FORK_DIVERSITY: 45,
	ORGANIC_ISSUE_MIN_COUNT: 3,
	ORGANIC_ISSUE_MIN_REPOS: 2,
	ORGANIC_ISSUE_MIN_DAYS: 7,
	POINTS_ORGANIC_ISSUE_ENGAGEMENT: 15,
	ORGANIC_MERGED_PR_MIN: 3,
	ORGANIC_MERGED_PR_HIGH: 10,
	ORGANIC_MERGED_PR_EXTREME: 25,
	ORGANIC_MERGED_PR_MIN_RATE: .5,
	ORGANIC_MERGED_PR_MIN_OPENED: 3,
	POINTS_ORGANIC_MERGED_PR: 10,
	POINTS_ORGANIC_MERGED_PR_HIGH: 20,
	POINTS_ORGANIC_MERGED_PR_EXTREME: 30
};
/**
* How sure we are about the result, from 0 to 1.
*
* It goes up when we see more events, and when those events cover more days.
*/
function calculateConfidence(window) {
	if (window.eventCount === 0) return 0;
	const countRatio = window.eventCount / CONFIG.CONFIDENCE_FULL_EVENTS;
	const countConfidence = Math.min(1, countRatio);
	const spanRatio = window.spanDays / CONFIG.CONFIDENCE_FULL_SPAN_DAYS;
	const spanConfidence = Math.min(1, spanRatio);
	const confidence = .7 * countConfidence + .3 * spanConfidence;
	return Math.round(Math.min(1, Math.max(0, confidence)) * 100) / 100;
}
function detectAccountAge(accountAge) {
	if (accountAge < CONFIG.AGE_NEW_ACCOUNT) return [{
		id: "new-account",
		points: CONFIG.POINTS_NEW_ACCOUNT,
		group: "account-age",
		facts: { ageDays: accountAge },
		events: []
	}];
	if (accountAge < CONFIG.AGE_YOUNG_ACCOUNT) return [{
		id: "young-account",
		points: CONFIG.POINTS_YOUNG_ACCOUNT,
		group: "account-age",
		facts: { ageDays: accountAge },
		events: []
	}];
	return [];
}
/** The owner part of "owner/name": everything before the last slash. */
function ownerOf(repo) {
	const slash = repo.lastIndexOf("/");
	return slash === -1 ? repo : repo.slice(0, slash);
}
/** The name part of "owner/name": everything after the last slash. */
function nameOf(repo) {
	const slash = repo.lastIndexOf("/");
	return slash === -1 ? void 0 : repo.slice(slash + 1);
}
/** True when the account owns the repository. Logins ignore letter case. */
function isOwnRepo(repo, login) {
	return ownerOf(repo).toLowerCase() === login.toLowerCase();
}
/** True when the repository belongs to someone other than the account. */
function isExternalRepo(repo, login) {
	return ownerOf(repo) !== "" && !isOwnRepo(repo, login);
}
const SECOND = 1e3;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
function toTime(value) {
	return Date.parse(value ?? "");
}
function isValidTime(time) {
	return !Number.isNaN(time);
}
function toISO(time) {
	return new Date(time).toISOString();
}
/** The calendar day as YYYY-MM-DD, in UTC. */
function toDay(time) {
	return toISO(time).slice(0, 10);
}
function addHours(time, hours) {
	return time + hours * HOUR;
}
function secondsBetween(start, end) {
	return (end - start) / SECOND;
}
function minutesBetween(start, end) {
	return (end - start) / MINUTE;
}
function hoursBetween(start, end) {
	return (end - start) / HOUR;
}
function daysBetween(start, end) {
	return (end - start) / DAY;
}
/** The earliest and the latest valid time in a list, or null when there is none. */
function timeRange(times) {
	let start = Number.POSITIVE_INFINITY;
	let end = Number.NEGATIVE_INFINITY;
	for (const time of times) {
		if (!isValidTime(time)) continue;
		start = Math.min(start, time);
		end = Math.max(end, time);
	}
	if (start > end) return null;
	return {
		start,
		end
	};
}
/** Minutes between the earliest and the latest time in a list. */
function spanMinutes(times) {
	const range = timeRange(times);
	if (!range) return 0;
	return minutesBetween(range.start, range.end);
}
/** Days between the earliest and the latest time in a list. */
function spanDays(times) {
	const range = timeRange(times);
	if (!range) return 0;
	return daysBetween(range.start, range.end);
}
/**
* The longest run of back-to-back days in a list of YYYY-MM-DD days.
* Repeated and empty days are ignored. When two runs are equally long, the
* earlier one wins.
*/
function longestDayStreak(days) {
	const sorted = [...new Set(days)].filter(Boolean).sort();
	const first = sorted[0];
	if (first === void 0) return null;
	let longest = {
		length: 1,
		firstDay: first,
		lastDay: first
	};
	let current = { ...longest };
	for (let i = 1; i < sorted.length; i++) {
		const previous = sorted[i - 1] ?? "";
		const day = sorted[i] ?? "";
		if (daysBetween(toTime(previous), toTime(day)) === 1) current = {
			...current,
			length: current.length + 1,
			lastDay: day
		};
		else current = {
			length: 1,
			firstDay: day,
			lastDay: day
		};
		if (current.length > longest.length) longest = current;
	}
	return longest;
}
/**
* Measure how spread out a set of counts is.
* Low = concentrated in a few buckets (bot-like). High = evenly spread.
*/
function calculateShannonsEntropy(counts) {
	if (counts.length === 0) return 0;
	const total = counts.reduce((sum, count) => sum + count, 0);
	if (total === 0) return 0;
	let entropy = 0;
	for (const count of counts) if (count > 0) {
		const probability = count / total;
		entropy -= probability * Math.log2(probability);
	}
	return entropy;
}
/**
* Same measure, rescaled to 0-1 so lists of different sizes can be compared.
* 0 = all in one bucket, 1 = perfectly even.
*/
function calculateNormalizedShannonsEntropy(counts) {
	if (counts.length <= 1) return 0;
	return calculateShannonsEntropy(counts) / Math.log2(counts.length);
}
/**
* Turn a number into points using [value, points] pairs, sorted small to large.
*
* A value between two pairs lands between their points; outside the range it
* clamps to the first or last. Sliding instead of jumping means one extra fork
* (or PR, or comment) can never suddenly double the score.
*/
function rampPoints(value, anchors) {
	const first = anchors[0];
	if (!first) return 0;
	if (value <= first[0]) return first[1];
	const last = anchors[anchors.length - 1];
	if (!last) return 0;
	if (value >= last[0]) return last[1];
	for (let i = 1; i < anchors.length; i++) {
		const lower = anchors[i - 1];
		const upper = anchors[i];
		if (!lower || !upper) continue;
		if (value <= upper[0]) {
			const span = upper[0] - lower[0];
			if (span <= 0) return upper[1];
			const t = (value - lower[0]) / span;
			return Math.round(lower[1] + t * (upper[1] - lower[1]));
		}
	}
	return last[1];
}
/**
* The highest level a value reaches, or undefined when it is below all of
* them. Levels must go from the lowest `min` to the highest.
*
* @example
* levelFor(12, [{ min: 10, id: "high" }, { min: 15, id: "extreme" }]); // { min: 10, id: "high" }
*/
function levelFor(value, levels) {
	let reached;
	for (const level of levels) if (value >= level.min) reached = level;
	return reached;
}
/** Put items into lists by key. Keys and items keep the order they came in. */
function groupBy(items, keyOf) {
	const groups = /* @__PURE__ */ new Map();
	for (const item of items) {
		const key = keyOf(item);
		const group = groups.get(key);
		if (group) group.push(item);
		else groups.set(key, [item]);
	}
	return groups;
}
/** Count items by key. */
function countBy(items, keyOf) {
	const counts = /* @__PURE__ */ new Map();
	for (const item of items) {
		const key = keyOf(item);
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	return counts;
}
function sortByTime(items, getTime) {
	return items.map((item) => ({
		item,
		time: getTime(item)
	})).filter((entry) => isValidTime(entry.time)).sort((a, b) => a.time - b.time);
}
/**
* Slide a window of `windowHours` along a list sorted oldest first, and yield
* the window that ends at each item. The window keeps every earlier item that
* is at most `windowHours` older than that last item.
*/
function* slidingWindows(timeline, windowHours) {
	let start = 0;
	for (const [end, entry] of timeline.entries()) {
		while (hoursBetween(timeline[start]?.time ?? entry.time, entry.time) > windowHours) start++;
		yield {
			start,
			end
		};
	}
}
/**
* Find the busiest stretch of `windowHours`, anywhere in the list.
*
* Scanning the whole list instead of counting back from today keeps the result
* stable whenever we run the check, and old bursts stay visible.
*/
function densestWindow(items, getTime, windowHours) {
	const timeline = sortByTime(items, getTime);
	let busiest = {
		start: 0,
		end: -1
	};
	for (const window of slidingWindows(timeline, windowHours)) if (window.end - window.start > busiest.end - busiest.start) busiest = window;
	const busiestItems = timeline.slice(busiest.start, busiest.end + 1).map((entry) => entry.item);
	return {
		count: busiestItems.length,
		items: busiestItems
	};
}
/**
* Like `densestWindow`, but counts different keys instead of items: ten
* comments on one repository count once. Use it to find bursts that spray
* over many repositories or pull requests.
*/
function densestDistinctWindow(items, getTime, getKey, windowHours) {
	const timeline = sortByTime(items, getTime);
	let busiest = {
		start: 0,
		end: -1
	};
	let mostKeys = 0;
	for (const window of slidingWindows(timeline, windowHours)) {
		const windowItems = timeline.slice(window.start, window.end + 1);
		const keys = new Set(windowItems.map((entry) => getKey(entry.item)));
		if (keys.size > mostKeys) {
			mostKeys = keys.size;
			busiest = window;
		}
	}
	const busiestItems = timeline.slice(busiest.start, busiest.end + 1).map((entry) => entry.item);
	return {
		distinct: mostKeys,
		items: busiestItems
	};
}
function isOpenedPR(event) {
	return event.type === "pull-request" && event.action === "opened";
}
function isBranchCreation(event) {
	return event.type === "create" && event.ref?.type === "branch";
}
function isRepoCreation(event) {
	return event.type === "create" && event.ref?.type === "repository";
}
function eventTime(event) {
	return toTime(event.at);
}
/**
* The events with their time read once, oldest first. Events without a
* readable time are left out, because they cannot be placed in order.
*/
function toTimeline(events) {
	return events.map((event) => ({
		event,
		time: eventTime(event)
	})).filter((entry) => isValidTime(entry.time)).sort((a, b) => a.time - b.time);
}
/** `densestWindow` for activity events. */
function densestEventWindow(events, windowHours) {
	return densestWindow(events, eventTime, windowHours);
}
/** The events on repositories the account does not own. */
function externalEventsOf(events, login) {
	return events.filter((event) => isExternalRepo(event.repo, login));
}
/**
* Repositories owned by someone else that the account pushed to or created a
* branch or tag in. Both need write access, which a maintainer had to grant,
* so the account works there as a collaborator, not as an outsider.
*/
function collaboratorReposOf(events, login) {
	const writes = externalEventsOf(events, login).filter((event) => event.type === "push" || event.type === "create");
	return new Set(writes.map((event) => event.repo));
}
/**
* Repos the account can push to: the ones it owns, and the ones where it
* works as a collaborator (see `collaboratorReposOf`).
*/
function pushAccessReposOf(events, login) {
	const ownRepos = events.map((event) => event.repo).filter((repo) => isOwnRepo(repo, login));
	return /* @__PURE__ */ new Set([...ownRepos, ...collaboratorReposOf(events, login)]);
}
/**
* True when most of the activity on other people's repos happens under one
* owner: the organization the account works for, or the project it helps run.
* That owner is the account's home, even without repositories of its own.
* Spam goes the other way and spreads over many owners.
*/
function hasHomeOwner(externalEvents) {
	if (externalEvents.length === 0) return false;
	const eventsPerOwner = countBy(externalEvents, (event) => ownerOf(event.repo).toLowerCase());
	return Math.max(...eventsPerOwner.values()) / externalEvents.length >= CONFIG.HOME_OWNER_MIN_SHARE;
}
/** Measure the 24 hours that start with the event at `startIndex`. */
function measureDay(timeline, startIndex) {
	const start = timeline[startIndex]?.time ?? 0;
	const end = addHours(start, 24);
	const dayEntries = [];
	for (let i = startIndex; i < timeline.length; i++) {
		const entry = timeline[i];
		if (!entry || entry.time >= end) break;
		dayEntries.push(entry);
	}
	const activeHours = new Set(dayEntries.map((entry) => Math.floor(hoursBetween(start, entry.time))));
	const times = [...dayEntries.map((entry) => entry.time), end];
	let longestRest = 0;
	for (let i = 1; i < times.length; i++) {
		const gap = hoursBetween(times[i - 1] ?? start, times[i] ?? end);
		longestRest = Math.max(longestRest, gap);
	}
	return {
		start,
		end,
		hoursActive: activeHours.size,
		longestRest,
		events: dayEntries.map((entry) => entry.event)
	};
}
/** Busy in nearly every hour, with several events in each of them. */
function isBusyAllDay(day) {
	if (day.events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return false;
	if (day.hoursActive < CONFIG.HOURS_ACTIVE_EXTREME) return false;
	return day.events.length / day.hoursActive >= CONFIG.EVENTS_PER_HOUR_MIN;
}
/**
* Find any 24 hours where the account never stopped long enough to sleep.
*
* We slide a 24 hour window over the events instead of looking at each calendar
* day. Calendar days depend on the timezone, so a busy night that runs over
* midnight would be split in two and we would miss it.
*/
function detectInhumanActivityPattern(events) {
	const timeline = toTimeline(events);
	if (timeline.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	let leastRested;
	for (let start = 0; start < timeline.length; start++) {
		const day = measureDay(timeline, start);
		if (!isBusyAllDay(day)) continue;
		if (!leastRested || day.longestRest < leastRested.longestRest) leastRested = day;
	}
	if (!leastRested || leastRested.longestRest >= CONFIG.REST_GAP_MIN_HOURS) return [];
	return [{
		id: "always-active",
		points: leastRested.longestRest < CONFIG.REST_GAP_NONE_HOURS ? CONFIG.POINTS_24_7_NO_REST : CONFIG.POINTS_24_7_ACTIVITY,
		group: "timing",
		amplifiable: true,
		facts: {
			windowStart: toISO(leastRested.start),
			hoursActive: leastRested.hoursActive,
			longestRestHours: leastRested.longestRest,
			events: leastRested.events.length
		},
		events: leastRested.events
	}];
}
/**
* GitHub Apps that are AI coding agents: the app's slug, and the name people
* know the agent by. When one of these apps posts a comment or an issue for
* an account, GitHub names the app on it. Add an app only after you see it
* post for real accounts.
*/
const AI_AGENT_APPS = /* @__PURE__ */ new Map([
	["chatgpt-codex-connector", "Codex"],
	["claude", "Claude"],
	["cursor", "Cursor"]
]);
/**
* A post is a comment the account wrote on an issue or a pull request, or an
* issue it opened. Only posts can name the app that made them.
*/
function isPost(event) {
	const isNewIssue = event.type === "issue" && event.action === "opened";
	return event.type === "issue-comment" || isNewIssue;
}
function isAIAgentPost(event) {
	return event.viaApp !== void 0 && AI_AGENT_APPS.has(event.viaApp);
}
/**
* Comments and issues that an AI agent posted for the account, more than
* once. This is proof that the account uses automation, so it can never be
* "organic" (see `capForAIAttribution`). The proof adds no penalty: using an
* agent is not spam. Heavy use gets points from `ai-post-volume`, and the
* other checks measure how the account behaves.
*/
function detectAIAgentApp(events) {
	const allPosts = events.filter(isPost);
	const agentPosts = allPosts.filter(isAIAgentPost);
	if (agentPosts.length < CONFIG.AI_AGENT_APP_MIN_POSTS) return [];
	const apps = new Set(agentPosts.map((post) => post.viaApp).filter((app) => app !== void 0));
	return [{
		id: "ai-agent-app",
		points: CONFIG.POINTS_AI_AGENT_APP,
		group: "ai-attribution",
		facts: {
			posts: agentPosts.length,
			allPosts: allPosts.length,
			apps: [...apps]
		},
		events: agentPosts
	}];
}
const AI_AGENT_PREFIXES = [
	"codex/",
	"devin/",
	"aider/",
	"copilot/",
	"claude/",
	"swe-agent/",
	"swe-bench/"
];
/** The AI agent prefix a branch name starts with, if any. */
function aiAgentPrefixOf(branch) {
	const name = (branch.ref?.name ?? "").toLowerCase();
	return AI_AGENT_PREFIXES.find((prefix) => name.startsWith(prefix));
}
/** Branches the account created with an AI agent prefix, like `codex/fix`. */
function aiBranchesOf(events) {
	return events.filter(isBranchCreation).filter((branch) => aiAgentPrefixOf(branch) !== void 0);
}
/**
* Branches named by an AI agent, more than once. This is proof that the
* account uses automation, so it can never be "organic" (see
* `capForAIAttribution`). We count branches, not their share of all
* branches: a share hides a habit on a busy account.
*/
function detectAIAgentBranchPrefix(events) {
	const aiBranches = aiBranchesOf(events);
	if (aiBranches.length < CONFIG.AI_BRANCH_MIN) return [];
	const branches = events.filter(isBranchCreation);
	const prefixes = new Set(aiBranches.map(aiAgentPrefixOf).filter((prefix) => prefix !== void 0));
	return [{
		id: "ai-branch-prefix",
		points: CONFIG.POINTS_AI_BRANCH_PREFIX,
		group: "ai-attribution",
		amplifiable: true,
		facts: {
			aiBranches: aiBranches.length,
			branches: branches.length,
			ratio: aiBranches.length / branches.length,
			prefixes: [...prefixes]
		},
		events: aiBranches
	}];
}
const AI_BRANCH_DAY_RAMP = [
	[CONFIG.AI_BRANCHES_DAY_LIGHT, 0],
	[CONFIG.AI_BRANCHES_DAY_HEAVY, CONFIG.POINTS_AI_BRANCHES_DAY_HEAVY],
	[CONFIG.AI_BRANCHES_DAY_EXTREME, CONFIG.POINTS_AI_BRANCHES_DAY_EXTREME]
];
const AI_POST_DAY_RAMP = [
	[CONFIG.AI_POSTS_DAY_LIGHT, 0],
	[CONFIG.AI_POSTS_DAY_HEAVY, CONFIG.POINTS_AI_POSTS_DAY_HEAVY],
	[CONFIG.AI_POSTS_DAY_EXTREME, CONFIG.POINTS_AI_POSTS_DAY_EXTREME]
];
/** The busiest day of AI agent branches. */
function detectAIBranchVolume(events) {
	const aiBranches = aiBranchesOf(events);
	const day = densestEventWindow(aiBranches, 24);
	const points = rampPoints(day.count, AI_BRANCH_DAY_RAMP);
	if (points === 0) return [];
	return [{
		id: "ai-branch-volume",
		points,
		group: "ai-attribution",
		amplifiable: true,
		facts: {
			busiestDay: day.count,
			aiBranches: aiBranches.length
		},
		events: day.items
	}];
}
/** The busiest day of posts that an AI agent app made for the account. */
function detectAIPostVolume(events) {
	const aiPosts = events.filter(isAIAgentPost);
	const day = densestEventWindow(aiPosts, 24);
	const points = rampPoints(day.count, AI_POST_DAY_RAMP);
	if (points === 0) return [];
	return [{
		id: "ai-post-volume",
		points,
		group: "ai-attribution",
		amplifiable: true,
		facts: {
			busiestDay: day.count,
			aiPosts: aiPosts.length
		},
		events: day.items
	}];
}
/**
* Using an AI agent is not spam, so the proof flags take no points. Using it
* this much in one day is automation, so these flags do.
*/
function detectAIVolume(events) {
	return [...detectAIBranchVolume(events), ...detectAIPostVolume(events)];
}
const BOUNTY_REPO_PATHS = new Set([
	"0106hyh/hammer-and-nail",
	"0106hyh/kickama-manifest-wizard",
	"123a-bcd/nailstorm-bounty-forge-358",
	"123a-bcd/zeroeye",
	"2lll5/TentOfTrials",
	"9904099/hammer-and-nail-bounty",
	"9904099/zeroeye",
	"aLexzzz430/Cognitive-OS",
	"alulaalmi/Apache-APISIX",
	"ANAVHEOBA/PrivacyLayer",
	"Andyyook/zeroeye",
	"aozorayama45/Apache-DolphinScheduler",
	"aozorayama45/Traefik",
	"asyncapi/tck",
	"atharvnaik1/ipaship-audit",
	"auscaster/frantic-board",
	"benglezhenjun/zeroeye",
	"bolivian-peru/marketplace-service-template",
	"caydyan/zeroeye",
	"commaai/opendbc",
	"cuentaprueba244w-dotcom/TentOfTrials",
	"cuentaprueba244w-dotcom/zeroeye",
	"Dasharo/dasharo-issues",
	"davontepowlowsk1i/Apache-Pulsar",
	"davontepowlowsk1i/CockroachDB",
	"davontepowlowsk1i/gofiber-fiber",
	"digitaldesignerjazz/atrium-forum",
	"Dipraise1/Engram",
	"dungkimtran3d/Traefik",
	"elnahomenick123/Gitea",
	"elnahomenick123/Vault",
	"eunseobchoi/NIPS26_A_CV2024",
	"FreezingMoon/AncientBeast",
	"hunki1488-a11y/AIgor",
	"illbnm/homelab-stack",
	"INDIGOAZUL/la-tanda-web",
	"jackjin1997/TentOfTrials",
	"jackjin1997/zeroeye",
	"jaxassistant55/TentOfTrials",
	"Jennycruzy/sovereign-genesis",
	"jeromyritchie52/Apache-ZooKeeper",
	"jhosepm352-design/oabp-langchain-tool",
	"juanitahagenes/ClickHouse",
	"kcolbchain/arka",
	"killernova/zeroeye",
	"lakhman108/zeroeye",
	"lily-protocol/lily-backend",
	"lobster-trap/Kickama",
	"lobster-trap/SmartGesture",
	"maitebloger111/Apache-Arrow",
	"manav8498/TentOfTrials",
	"mergeos-bounties/mergeos",
	"midnightntwrk/contributor-hub",
	"moorcheh-ai/memanto",
	"Paratii-Video/paratii-js",
	"Paratii-Video/paratii-mediaplayer",
	"Paratii-Video/paratii-portal",
	"pci-tamper-protect/e-skimming-labs",
	"Peter7896/TentOfTrials",
	"Peter7896/zeroeye",
	"priyanshudumps/fuel-agent-kit",
	"promptpolish-ai/git-context",
	"quachminh11/VictoriaMetrics",
	"relayhop/sn-monetization-runtime",
	"remotion-dev/remotion",
	"renaudgenard/TentOfTrials",
	"renaudgenard/zeroeye",
	"Reqrefusion/FreeCAD-Documentation-Project",
	"rodrickparker11/TiKV",
	"runxhq/runx",
	"Scottcjn/bottube",
	"Scottcjn/Rustchain",
	"Scottcjn/rustchain-bounties",
	"Scottcjn/rustchain-dialup",
	"Scottcjn/vintage-voice",
	"SecureBananaLabs/bug-bounty",
	"shaiananvari8/zeroeye",
	"skndash96/bountic",
	"SnowfallHD/TentOfTrials",
	"SnowfallHD/zeroeye",
	"Soengkit/frailbox-checkpoint",
	"Soengkit/zeroeye",
	"Soengkit/zeroeye-killernova",
	"SolFoundry/solfoundry",
	"SPLURT-Station/S.P.L.U.R.T-tg",
	"tari-project/minotari-cli",
	"tari-project/tari",
	"tari-project/universe",
	"tari-project/wallet-benchmarks",
	"tari-project/wxtm-bridge-frontend",
	"TauCetiStation/TauCetiClassic",
	"tenstorrent/tt-llk",
	"tenstorrent/tt-metal",
	"thanhle74/kickama",
	"thanhle74/TentOfTrials",
	"thaohuynh14zc/GORM",
	"thaohuynh14zc/spf13-cobra",
	"thaohuynh14zc/urfave-cli",
	"Thecesar85/TentOfTrials-bounty-67",
	"vedanshjainvj/Job-Hive",
	"victorjones6awpg/Casbin",
	"warpspeedopen-source/warpspeed-bounties",
	"watney-ai/open-source-bounties",
	"waxeye7/screeps-bounty-arena",
	"weilixiong/TentOfTrials",
	"weilixiong/zeroeye",
	"wulansari999/Kickama-Wulansari-Bounty",
	"xevrion-v2/agent-playground",
	"xxnjms1-code/kickama-prize-lab",
	"UnsafeLabs/Bounty-Hunters",
	"charles-openclaw/charles-microbounties"
].map((repo) => repo.toLowerCase()));
/**
* Bounty campaigns copy the same repository under many throwaway accounts,
* like "zeroeye". Once a name shows up under several owners in the list, any
* repository with that name counts, so a new copy is caught before it is
* listed.
*
* Names seen under fewer owners only count with their owner. Campaigns also
* copy the names of real projects ("Vault", "Gitea", "Traefik"), and matching
* those by name alone would flag everyone who contributes to the real project.
*/
function campaignNamesOf(paths) {
	const pathsByName = groupBy(paths, (path) => nameOf(path));
	const campaignNames = /* @__PURE__ */ new Set();
	for (const [name, namePaths] of pathsByName) {
		const owners = new Set(namePaths.map(ownerOf));
		if (name && owners.size >= CONFIG.BOUNTY_CAMPAIGN_MIN_OWNERS) campaignNames.add(name);
	}
	return campaignNames;
}
const BOUNTY_CAMPAIGN_NAMES = campaignNamesOf(BOUNTY_REPO_PATHS);
/** True when activity in this repository counts as bounty program activity. */
function isBountyRepo(repo) {
	const lower = repo.toLowerCase();
	if (BOUNTY_REPO_PATHS.has(lower)) return true;
	const name = nameOf(lower);
	return name !== void 0 && BOUNTY_CAMPAIGN_NAMES.has(name);
}
/** Titles like "[$25 BOUNTY] ..." or "$50 USDC ...". */
const BOUNTY_LABEL_PATTERN = /\[\$\d+|\$\d+\s*(bounty|usd|usdc)/i;
function isBountyLabeling(event) {
	return event.type === "issue" && event.action === "labeled" && isBountyRepo(event.repo) && BOUNTY_LABEL_PATTERN.test(event.issue?.title ?? "");
}
/** Accounts that put bounty prices on issues are running a bounty campaign. */
function detectBountyLabelInfrastructure(events) {
	const labeledIssues = events.filter(isBountyLabeling);
	if (labeledIssues.length < CONFIG.BOUNTY_LABEL_MIN) return [];
	const repos = new Set(labeledIssues.map((event) => event.repo));
	return [{
		id: "bounty-labels",
		points: CONFIG.POINTS_BOUNTY_LABEL_INFRA,
		group: "bounty",
		amplifiable: true,
		facts: {
			issues: labeledIssues.length,
			repos: repos.size
		},
		events: labeledIssues
	}];
}
function bountyPROutcome(event, action) {
	return event.type === "pull-request" && event.action === action && isBountyRepo(event.repo);
}
function collectBountyPRs(events) {
	const opened = events.filter(isOpenedPR);
	return {
		opened,
		toBountyRepos: opened.filter((event) => isBountyRepo(event.repo)),
		merged: events.filter((event) => bountyPROutcome(event, "merged")),
		closed: events.filter((event) => bountyPROutcome(event, "closed"))
	};
}
/**
* How strongly the account's PRs lean towards bounty repos, or null when they
* do not. Contributors who get most of their bounty PRs merged are doing real
* work, so they get no signal.
*/
function bountySignalOf(prs) {
	if (prs.opened.length < CONFIG.BOUNTY_REPO_MIN_PRS || prs.toBountyRepos.length === 0) return null;
	const ratio = prs.toBountyRepos.length / prs.opened.length;
	if (ratio < CONFIG.BOUNTY_REPO_RATIO_LOW) return null;
	const resolved = prs.merged.length + prs.closed.length;
	if (resolved > 0) {
		if (prs.merged.length / resolved >= CONFIG.BOUNTY_REPO_MERGE_RATE_CLEAN) return null;
	}
	if (ratio >= CONFIG.BOUNTY_REPO_RATIO_HIGH) return "high";
	return "low";
}
function hasBountyRepoEngagement(events) {
	return collectBountyPRs(events).toBountyRepos.length >= CONFIG.BOUNTY_REPO_MIN_PRS;
}
function getBountyPRSignal(events) {
	return bountySignalOf(collectBountyPRs(events));
}
function detectBountyRepoPRs(events) {
	const prs = collectBountyPRs(events);
	const signal = bountySignalOf(prs);
	if (!signal) return [];
	return [{
		id: signal === "high" ? "bounty-prs-high" : "bounty-prs-low",
		points: 0,
		group: "bounty",
		amplifiable: false,
		facts: {
			bountyPRs: prs.toBountyRepos.length,
			openedPRs: prs.opened.length,
			ratio: prs.toBountyRepos.length / prs.opened.length,
			merged: prs.merged.length,
			closed: prs.closed.length
		},
		events: [
			...prs.toBountyRepos,
			...prs.merged,
			...prs.closed
		]
	}];
}
/**
* Pair each branch with the first PR that opens within
* BRANCH_PR_TIME_WINDOW_SECONDS after it, among PRs with the same key (the
* repository, or the project name). Each PR is used for one branch at most.
* Both lists must be sorted oldest first.
*/
function pairBranchesWithPRs(branches, prs, keyOf, isPair) {
	const prsByKey = groupBy(prs, (pr) => keyOf(pr.event));
	const nextPRIndex = /* @__PURE__ */ new Map();
	const matches = [];
	for (const branch of branches) {
		const key = keyOf(branch.event);
		if (key === void 0) continue;
		const candidates = prsByKey.get(key);
		if (!candidates) continue;
		let index = nextPRIndex.get(key) ?? 0;
		while ((candidates[index]?.time ?? Infinity) < branch.time) index++;
		const pr = candidates[index];
		if (pr) {
			const gapSeconds = Math.trunc(secondsBetween(branch.time, pr.time));
			if (gapSeconds <= CONFIG.BRANCH_PR_TIME_WINDOW_SECONDS && isPair(branch.event, pr.event)) {
				matches.push({
					branch,
					pr,
					gapSeconds
				});
				index++;
			}
		}
		nextPRIndex.set(key, index);
	}
	return matches;
}
function connectionsOf(matches) {
	return matches.map((match) => ({
		from: match.branch.event,
		to: match.pr.event
	}));
}
/** Every branch event first, then every PR event. */
function eventsOf(matches) {
	const branches = matches.map((match) => match.branch.event);
	const prs = matches.map((match) => match.pr.event);
	return [...branches, ...prs];
}
function longestGapOf(matches) {
	return Math.max(0, ...matches.map((match) => match.gapSeconds));
}
/**
* The branch and the PR are in the same repository, and the account owns it.
*
* Only the account's own repos count here. Branching directly inside someone
* else's repo requires push access that a maintainer had to grant, so those
* are normal collaborators moving fast. An automation spraying PRs at repos it
* has no access to has to fork first, and the fork check catches that.
*/
function detectOwnRepoPattern(input) {
	const { branches, prs, login, isEstablished, minRatio } = input;
	const minPairs = isEstablished ? CONFIG.BRANCH_PR_PATTERN_MIN_PAIRS_ESTABLISHED : CONFIG.BRANCH_PR_PATTERN_MIN_PAIRS;
	const ownBranches = branches.filter((b) => isOwnRepo(b.event.repo, login));
	const ownPRs = prs.filter((pr) => isOwnRepo(pr.event.repo, login));
	if (ownBranches.length < minPairs || ownPRs.length < minPairs) return;
	if (ownBranches.length / ownPRs.length < CONFIG.BRANCH_PR_COUNT_RATIO_MIN) return;
	const matches = pairBranchesWithPRs(ownBranches, ownPRs, (event) => event.repo, () => true);
	if (matches.length < minPairs) return;
	const ratio = matches.length / branches.length;
	if (ratio < minRatio) return;
	return {
		id: "branch-pr-pattern",
		points: CONFIG.POINTS_BRANCH_PR_AUTOMATION,
		group: "branch-pr",
		amplifiable: true,
		facts: {
			pairs: matches.length,
			minPairs,
			branches: branches.length,
			ownBranches: ownBranches.length,
			ratio,
			minRatio,
			maxGapSeconds: longestGapOf(matches)
		},
		events: eventsOf(matches),
		connections: connectionsOf(matches)
	};
}
/**
* The branch is in the account's fork and the PR goes to the original project:
* same repository name, different owner. Established accounts need fewer
* matches here, because this pattern is already a much narrower signal.
*/
function detectForkPattern(input) {
	const { branches, prs, login, isEstablished, minRatio } = input;
	const minPairs = isEstablished ? CONFIG.BRANCH_PR_FORK_MIN_PAIRS_ESTABLISHED : CONFIG.BRANCH_PR_PATTERN_MIN_PAIRS;
	if (branches.length < minPairs || prs.length < minPairs) return;
	const matches = pairBranchesWithPRs(branches, prs, (event) => nameOf(event.repo), (branch, pr) => isOwnRepo(branch.repo, login) && !isOwnRepo(pr.repo, login));
	if (matches.length < minPairs) return;
	const ratio = matches.length / branches.length;
	if (ratio < minRatio) return;
	return {
		id: "fork-pr-pattern",
		points: CONFIG.POINTS_BRANCH_PR_AUTOMATION,
		group: "branch-pr",
		amplifiable: true,
		facts: {
			pairs: matches.length,
			minPairs,
			branches: branches.length,
			ratio,
			minRatio,
			maxGapSeconds: longestGapOf(matches)
		},
		events: eventsOf(matches),
		connections: connectionsOf(matches)
	};
}
/**
* Looks for branches that turn into a pull request almost immediately, again
* and again. People can be this fast too (branch, push, `gh pr create`), so a
* match is a hint that something is automated, not proof of it.
*/
function detectBranchPRAutomation(events, isEstablished, accountName) {
	const input = {
		branches: toTimeline(events.filter(isBranchCreation)),
		prs: toTimeline(events.filter(isOpenedPR)),
		login: accountName,
		isEstablished,
		minRatio: isEstablished ? CONFIG.BRANCH_PR_PATTERN_RATIO_MIN_ESTABLISHED : CONFIG.BRANCH_PR_PATTERN_RATIO_MIN
	};
	const flag = detectOwnRepoPattern(input) ?? detectForkPattern(input);
	if (!flag) return [];
	return [flag];
}
const HOURS = 24;
const RADIANS_PER_HOUR = 2 * Math.PI / HOURS;
/**
* Guess the account's UTC offset from the hours it is most active.
*
* Hours wrap around (23:00 is next to 00:00), so we average them on a circle
* and assume the peak is early afternoon local time. If activity is spread
* evenly, `confidence` is near 0 and the offset is 0.
*/
function estimateUtcOffset(events) {
	let cos = 0;
	let sin = 0;
	let total = 0;
	for (const event of events) {
		const time = toTime(event.at);
		if (!isValidTime(time)) continue;
		const date = new Date(time);
		const angle = (date.getUTCHours() + date.getUTCMinutes() / 60) * RADIANS_PER_HOUR;
		cos += Math.cos(angle);
		sin += Math.sin(angle);
		total++;
	}
	if (total < CONFIG.TZ_MIN_EVENTS) return {
		offsetHours: 0,
		confidence: 0
	};
	const resultantLength = Math.sqrt(cos * cos + sin * sin) / total;
	const confidence = Math.round(Math.min(1, Math.max(0, resultantLength)) * 100) / 100;
	if (confidence < CONFIG.TZ_MIN_CONFIDENCE) return {
		offsetHours: 0,
		confidence
	};
	let meanHourUtc = Math.atan2(sin, cos) / RADIANS_PER_HOUR;
	if (meanHourUtc < 0) meanHourUtc += HOURS;
	let offset = Math.round(CONFIG.TZ_LOCAL_ACTIVITY_CENTER - meanHourUtc);
	while (offset < -12) offset += HOURS;
	while (offset > 14) offset -= HOURS;
	return {
		offsetHours: offset,
		confidence
	};
}
/** Move a timestamp into the account's own local time. */
function toLocalTime(value, offsetHours) {
	return addHours(toTime(value), offsetHours);
}
/**
* The day in the account's own local time, as YYYY-MM-DD.
* Empty when the timestamp cannot be read.
*/
function localDay(value, offsetHours) {
	const time = toLocalTime(value, offsetHours);
	return isValidTime(time) ? toDay(time) : "";
}
/** The hour (0–23) in the account's own local time. */
function localHour(value, offsetHours) {
	return new Date(toLocalTime(value, offsetHours)).getUTCHours();
}
const CODING_TYPES = /* @__PURE__ */ new Set([
	"push",
	"pull-request",
	"review",
	"review-comment"
]);
/**
* Days, in the account's local time, with coding activity in at least
* HOURS_PER_DAY_INHUMAN different hours, spread evenly over them. A person
* working a long day still clusters their work in a few busy hours.
*/
function findMarathonDays(codingEvents, tzOffsetHours) {
	const eventsByDay = groupBy(codingEvents, (event) => localDay(event.at, tzOffsetHours));
	const marathonDays = /* @__PURE__ */ new Set();
	for (const [day, dayEvents] of eventsByDay) {
		if (!day) continue;
		const eventsPerHour = countBy(dayEvents, (event) => localHour(event.at, tzOffsetHours));
		const evenness = calculateNormalizedShannonsEntropy([...eventsPerHour.values()]);
		if (eventsPerHour.size >= CONFIG.HOURS_PER_DAY_INHUMAN && evenness > CONFIG.MARATHON_HOUR_EVENNESS_MIN) marathonDays.add(day);
	}
	return marathonDays;
}
/**
* Coding around the clock for days. One marathon day can happen to anyone;
* several in a row, or many in a few weeks, means nobody stopped to sleep.
* Everyone needs sleep, so this applies to accounts of any age.
*/
function detectCodingMarathons(events, tzOffsetHours = 0) {
	const codingEvents = events.filter((event) => CODING_TYPES.has(event.type));
	const marathonDays = findMarathonDays(codingEvents, tzOffsetHours);
	if (marathonDays.size < CONFIG.CONSECUTIVE_INHUMAN_DAYS_EXTREME) return [];
	const marathonEvents = codingEvents.filter((event) => marathonDays.has(localDay(event.at, tzOffsetHours)));
	const streak = longestDayStreak(marathonDays);
	if (streak && streak.length >= CONFIG.CONSECUTIVE_INHUMAN_DAYS_EXTREME) return [{
		id: "coding-streak",
		points: CONFIG.POINTS_NONSTOP_ACTIVITY,
		group: "timing",
		amplifiable: true,
		facts: {
			streakDays: streak.length,
			uniformDays: marathonDays.size
		},
		events: marathonEvents
	}];
	if (marathonDays.size >= CONFIG.FREQUENT_MARATHON_DAYS) return [{
		id: "coding-marathons",
		points: CONFIG.POINTS_FREQUENT_MARATHON,
		group: "timing",
		amplifiable: true,
		facts: { uniformDays: marathonDays.size },
		events: marathonEvents
	}];
	return [];
}
/**
* Commenting on an issue and opening a PR to the same repository a few minutes
* later leaves no time to read the code, write a fix and push it. Seen in
* several repositories, it points at an agent that claims issues and submits
* ready-made PRs.
*
* Only repositories where the account is an outsider count. Maintainers and
* collaborators often answer an issue and open the fix they already had
* straight away.
*/
function detectCommentBeforePR(events, accountName) {
	const collaboratorRepos = collaboratorReposOf(events, accountName);
	const isOutsiderIn = (repo) => isExternalRepo(repo, accountName) && !collaboratorRepos.has(repo);
	const comments = toTimeline(events.filter((event) => event.type === "issue-comment" && isOutsiderIn(event.repo)));
	const prsByRepo = groupBy(toTimeline(events.filter((event) => isOpenedPR(event) && isOutsiderIn(event.repo))), (pr) => pr.event.repo);
	const fastRepos = /* @__PURE__ */ new Set();
	const connections = [];
	let fastestSeconds = Number.POSITIVE_INFINITY;
	for (const comment of comments) for (const pr of prsByRepo.get(comment.event.repo) ?? []) {
		const gapMinutes = minutesBetween(comment.time, pr.time);
		if (gapMinutes > 0 && gapMinutes < CONFIG.COMMENT_BEFORE_PR_VERY_FAST_MINUTES) {
			fastRepos.add(comment.event.repo);
			connections.push({
				from: comment.event,
				to: pr.event
			});
			fastestSeconds = Math.min(fastestSeconds, secondsBetween(comment.time, pr.time));
		}
	}
	if (fastRepos.size < CONFIG.COMMENT_BEFORE_PR_VERY_FAST_MIN_REPOS) return [];
	const pairedEvents = new Set(connections.flatMap((connection) => [connection.from, connection.to]));
	return [{
		id: "comment-pr-fast",
		points: CONFIG.POINTS_COMMENT_BEFORE_PR_VERY_FAST,
		group: "comment-pr-timing",
		amplifiable: true,
		facts: {
			repos: fastRepos.size,
			fastestSeconds: Math.round(fastestSeconds)
		},
		events: [...pairedEvents],
		connections
	}];
}
const ISSUE_COMMENT_LEVELS = [{
	min: CONFIG.ISSUE_COMMENT_SPRAY_HIGH,
	id: "issue-comment-spray-high"
}, {
	min: CONFIG.ISSUE_COMMENT_SPRAY_EXTREME,
	id: "issue-comment-spray-extreme"
}];
const ISSUE_COMMENT_RAMP = [[CONFIG.ISSUE_COMMENT_SPRAY_HIGH, CONFIG.POINTS_ISSUE_COMMENT_SPRAY_HIGH], [CONFIG.ISSUE_COMMENT_SPRAY_EXTREME, CONFIG.POINTS_ISSUE_COMMENT_SPRAY_EXTREME]];
const PR_COMMENT_LEVELS = [{
	min: CONFIG.PR_COMMENT_SPRAY_HIGH,
	id: "pr-comment-spray-high"
}, {
	min: CONFIG.PR_COMMENT_SPRAY_EXTREME,
	id: "pr-comment-spray-extreme"
}];
const PR_COMMENT_RAMP = [[CONFIG.PR_COMMENT_SPRAY_HIGH, CONFIG.POINTS_PR_COMMENT_SPRAY_HIGH], [CONFIG.PR_COMMENT_SPRAY_EXTREME, CONFIG.POINTS_PR_COMMENT_SPRAY_EXTREME]];
/**
* The few minutes where the comments reached the most different targets. A
* person can write many comments in one thread quickly; writing to many
* different threads within a couple of minutes is what spam bots do.
*/
function busiestCommentBurst(comments, targetOf, windowMinutes) {
	const window = densestDistinctWindow(comments, eventTime, targetOf, windowMinutes / 60);
	return {
		comments: window.items,
		targets: window.distinct,
		minutes: spanMinutes(window.items.map(eventTime))
	};
}
/** Review comments on different PRs of the same repo are different targets. */
function pullRequestOf(comment) {
	const number = comment.pullRequest?.number;
	if (number) return `${comment.repo}#${number}`;
	return comment.repo;
}
function detectIssueCommentSpray(events) {
	const comments = events.filter((event) => event.type === "issue-comment");
	if (comments.length < CONFIG.ISSUE_COMMENT_MIN_FOR_SPRAY) return [];
	const burst = busiestCommentBurst(comments, (comment) => comment.repo, CONFIG.ISSUE_COMMENT_SPAM_WINDOW_MINUTES);
	const level = levelFor(burst.targets, ISSUE_COMMENT_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: rampPoints(burst.targets, ISSUE_COMMENT_RAMP),
		group: "comment-volume",
		amplifiable: true,
		facts: {
			comments: burst.comments.length,
			repos: burst.targets,
			windowMinutes: burst.minutes
		},
		events: burst.comments
	}];
}
function detectPRCommentSpray(events) {
	const comments = events.filter((event) => event.type === "review-comment");
	if (comments.length < CONFIG.PR_COMMENT_MIN_FOR_SPRAY) return [];
	const burst = busiestCommentBurst(comments, pullRequestOf, CONFIG.PR_COMMENT_SPAM_WINDOW_MINUTES);
	const level = levelFor(burst.targets, PR_COMMENT_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: rampPoints(burst.targets, PR_COMMENT_RAMP),
		group: "pr-comment-volume",
		amplifiable: true,
		facts: {
			comments: burst.comments.length,
			prs: burst.targets,
			windowMinutes: burst.minutes
		},
		events: burst.comments
	}];
}
function detectCommentSpam(events) {
	if (events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	return [...detectIssueCommentSpray(events), ...detectPRCommentSpray(events)];
}
/**
* Find old accounts that have no real history behind them.
*
* Old accounts can be bought, so an old creation date alone does not prove that
* a real person has been using it. An account made years ago that only started
* doing things recently is a warning sign, not a good sign.
*
* We only have the user and the last 90 days of events, so this is a careful
* guess rather than a certainty: an old account with almost no repos, where
* everything we can see happened in one short recent burst.
*
* A saturated window is left alone. When the platform sends as many events as
* it ever sends, a short span only means the account is very busy: there is
* older activity, we just cannot see it.
*/
function detectDormancy(events, accountAge, reposCount, window) {
	if (!(!window.saturated && accountAge >= CONFIG.DORMANCY_INFERRED_MIN_AGE_DAYS && reposCount <= CONFIG.DORMANCY_INFERRED_MAX_REPOS && window.eventCount >= CONFIG.MIN_EVENTS_FOR_ANALYSIS && window.spanDays <= CONFIG.DORMANCY_INFERRED_MAX_SPAN_DAYS)) return {
		flags: [],
		isDormantReactivation: false
	};
	return {
		isDormantReactivation: true,
		flags: [{
			id: "dormant-reactivation",
			points: CONFIG.POINTS_DORMANT_REACTIVATION,
			group: "account-age",
			amplifiable: true,
			facts: {
				ageDays: accountAge,
				repos: reposCount,
				events: window.eventCount,
				spanDays: window.spanDays
			},
			events
		}]
	};
}
/** Event types where the account talks to other people. */
const INTERACTION_TYPES = [
	"issue-comment",
	"review",
	"review-comment"
];
/**
* Bots tend to repeat one or two kinds of action. People mix many kinds and
* talk to others along the way.
*/
function detectNarrowActivityFocus(events) {
	if (events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const countsByType = countBy(events, (event) => event.type);
	const entropy = calculateNormalizedShannonsEntropy([...countsByType.values()]);
	const isNarrow = countsByType.size <= CONFIG.DIVERSITY_MAX_EVENT_TYPES && entropy < CONFIG.DIVERSITY_MAX_ENTROPY;
	const hasInteraction = INTERACTION_TYPES.some((type) => countsByType.has(type));
	const hasStars = countsByType.has("star");
	if (!isNarrow || hasInteraction || hasStars) return [];
	return [{
		id: "narrow-activity",
		points: CONFIG.POINTS_LOW_DIVERSITY,
		group: "diversity",
		amplifiable: true,
		facts: {
			eventTypes: countsByType.size,
			entropy
		},
		events
	}];
}
const FORK_24H_LEVELS = [
	{
		min: CONFIG.FORKS_HIGH,
		id: "fork-multiple"
	},
	{
		min: CONFIG.FORKS_EXTREME,
		id: "fork-spike"
	},
	{
		min: CONFIG.FORKS_SURGE_SEVERE,
		id: "fork-severe"
	},
	{
		min: CONFIG.FORKS_SURGE_EXTREME_HIGH,
		id: "fork-extreme"
	}
];
/** Points for forks in a 24 hour window, sliding between the steps below. */
const FORK_24H_RAMP = [
	[CONFIG.FORKS_HIGH, CONFIG.POINTS_MULTIPLE_FORKS],
	[CONFIG.FORKS_EXTREME, CONFIG.POINTS_FORK_SURGE],
	[CONFIG.FORKS_SURGE_SEVERE, CONFIG.POINTS_FORK_SURGE_SEVERE],
	[CONFIG.FORKS_SURGE_EXTREME_HIGH, CONFIG.POINTS_FORK_SURGE_EXTREME_HIGH]
];
function forkWindowFlag(id, points, window, totalForks) {
	return {
		id,
		points,
		group: "fork",
		amplifiable: true,
		facts: {
			forks: window.count,
			totalForks
		},
		events: window.items
	};
}
/**
* The most severe burst of forks within one, two or three days. The longer
* windows are checked on their own, so a small 24 hour burst cannot hide a
* bigger one spread over a few days.
*/
function strongestForkSpike(forks) {
	const candidates = [];
	const oneDay = densestEventWindow(forks, 24);
	const oneDayLevel = levelFor(oneDay.count, FORK_24H_LEVELS);
	if (oneDayLevel) {
		const points = rampPoints(oneDay.count, FORK_24H_RAMP);
		candidates.push(forkWindowFlag(oneDayLevel.id, points, oneDay, forks.length));
	}
	const twoDays = densestEventWindow(forks, 48);
	if (twoDays.count >= CONFIG.FORKS_SURGE_48H) {
		const points = CONFIG.POINTS_FORK_SURGE_48H;
		candidates.push(forkWindowFlag("fork-surge-48h", points, twoDays, forks.length));
	}
	const threeDays = densestEventWindow(forks, 72);
	if (threeDays.count >= CONFIG.FORKS_SURGE_72H) {
		const points = CONFIG.POINTS_FORK_SURGE_72H;
		candidates.push(forkWindowFlag("fork-surge-72h", points, threeDays, forks.length));
	}
	let strongest;
	for (const candidate of candidates) if (!strongest || candidate.points > strongest.points) strongest = candidate;
	return strongest;
}
/** A high average number of forks per day, kept up over several days. */
function detectForkRate(forks) {
	const days = Math.max(1, Math.trunc(spanDays(forks.map(eventTime))));
	const perDay = forks.length / days;
	if (!(perDay >= CONFIG.FORKS_PER_DAY_HIGH && days >= CONFIG.FORK_RATE_MIN_SPAN_DAYS)) return [];
	return [{
		id: "fork-rate",
		points: CONFIG.POINTS_FORKS_PER_DAY_HIGH,
		group: "fork",
		amplifiable: true,
		facts: {
			perDay,
			spanDays: days,
			totalForks: forks.length
		},
		events: forks
	}];
}
/**
* Forking on many days in a row. Days use the account's own local time, so a
* late night of forking counts as one day and not two.
*/
function detectForkStreak(forks, tzOffsetHours) {
	const dayOf = (fork) => localDay(fork.at, tzOffsetHours);
	const activeDays = new Set(forks.map(dayOf).filter(Boolean));
	if (activeDays.size < CONFIG.CONSECUTIVE_FORK_DAYS) return [];
	const streak = longestDayStreak(activeDays);
	if (!streak || streak.length < CONFIG.CONSECUTIVE_FORK_DAYS) return [];
	const streakForks = forks.filter((fork) => {
		const day = dayOf(fork);
		return day >= streak.firstDay && day <= streak.lastDay;
	});
	return [{
		id: "fork-streak",
		points: CONFIG.POINTS_CONSECUTIVE_FORK_DAYS,
		group: "fork",
		amplifiable: true,
		facts: {
			streakDays: streak.length,
			activeDays: activeDays.size,
			totalForks: forks.length
		},
		events: streakForks
	}];
}
const HOURS_PER_WEEK = 168;
function forkedRepo(fork) {
	return fork.repo;
}
/**
* Different repos forked per week, over the whole time we see.
* A span shorter than one week counts as one week, so a few days of
* forking is not stretched into a huge weekly number.
*/
function reposPerWeek(repos, days) {
	return repos / Math.max(1, days / 7);
}
/**
* Forks spread over many different repositories.
*
* The number of repos alone says little: many people fork 15 repos in a
* month. So the points add up three parts:
* - volume: how many different repos
* - speed: how many different repos per week, on average
* - intensity: the most different repos in any 7 days
* A calm pace gets few points, even with many repos.
*/
function detectForkScatter(forks) {
	const repos = new Set(forks.map(forkedRepo)).size;
	if (repos < CONFIG.FORK_REPO_DIVERSITY_HIGH) return [];
	const days = spanDays(forks.map(eventTime));
	const perWeek = reposPerWeek(repos, days);
	const busiestWeek = densestDistinctWindow(forks, eventTime, forkedRepo, HOURS_PER_WEEK);
	const volumePoints = rampPoints(repos, CONFIG.FORK_SCATTER_VOLUME_RAMP);
	const speedPoints = rampPoints(perWeek, CONFIG.FORK_SCATTER_SPEED_RAMP);
	const intensityPoints = rampPoints(busiestWeek.distinct, CONFIG.FORK_SCATTER_INTENSITY_RAMP);
	return [{
		id: "fork-scatter",
		points: volumePoints + speedPoints + intensityPoints,
		group: "fork",
		amplifiable: true,
		facts: {
			repos,
			totalForks: forks.length,
			spanDays: Math.trunc(days),
			reposPerWeek: Math.round(perWeek * 10) / 10,
			busiestWeekRepos: busiestWeek.distinct
		},
		events: forks
	}];
}
function detectForkActivity(events, tzOffsetHours = 0) {
	const forks = events.filter((event) => event.type === "fork");
	if (forks.length < CONFIG.FORKS_HIGH) return [];
	const spike = strongestForkSpike(forks);
	if (spike) return [strongerSpikeOrScatter(spike, detectForkScatter(forks))];
	return [
		...detectForkRate(forks),
		...detectForkStreak(forks, tzOffsetHours),
		...detectForkScatter(forks)
	];
}
function strongerSpikeOrScatter(spike, scatterFlags) {
	const scatter = scatterFlags[0];
	if (scatter && scatter.points > spike.points) return scatter;
	return spike;
}
/**
* Forks first, then branches, then PRs, each step finished before the next
* one starts: a script working through a list of repositories.
*/
function detectForkCombinedActivity(events) {
	const forks = events.filter((event) => event.type === "fork");
	if (forks.length < CONFIG.FORK_COMBINED_ACTIVITY_MIN || events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const forkedRepos = new Set(forks.map((fork) => fork.repo));
	const branches = events.filter((event) => isBranchCreation(event) && forkedRepos.has(event.repo));
	const prs = events.filter((event) => isOpenedPR(event) && forkedRepos.has(event.repo));
	if (branches.length < CONFIG.FORK_COMBINED_BRANCHES || prs.length < CONFIG.FORK_COMBINED_PRS) return [];
	const forkTimes = timeRange(forks.map(eventTime));
	const branchTimes = timeRange(branches.map(eventTime));
	const prTimes = timeRange(prs.map(eventTime));
	if (!forkTimes || !branchTimes || !prTimes) return [];
	if (!(forkTimes.end < branchTimes.start && branchTimes.start < prTimes.start && prs.length <= branches.length * CONFIG.FORK_COMBINED_MAX_PRS_PER_BRANCH)) return [];
	return [{
		id: "fork-chain",
		points: CONFIG.POINTS_FORK_COMBINED_ACTIVITY,
		group: "fork",
		amplifiable: true,
		facts: {
			forks: forks.length,
			branches: branches.length,
			prs: prs.length
		},
		events: [
			...forks,
			...branches,
			...prs
		]
	}];
}
const PR_WEEK_LEVELS = [{
	min: CONFIG.PRS_WEEK_VERY_HIGH,
	id: "pr-volume-week-high"
}, {
	min: CONFIG.PRS_WEEK_EXTREME,
	id: "pr-volume-week-extreme"
}];
const PR_WEEK_RAMP = [[CONFIG.PRS_WEEK_VERY_HIGH, CONFIG.POINTS_PRS_WEEK_VERY_HIGH], [CONFIG.PRS_WEEK_EXTREME, CONFIG.POINTS_PRS_WEEK_EXTREME]];
const PR_DISTRIBUTED_RAMP = [[CONFIG.PRS_SPAM_ROLLING_30DAYS, CONFIG.POINTS_PR_SPAM_DISTRIBUTED], [CONFIG.PRS_SPAM_ROLLING_30DAYS_EXTREME, CONFIG.POINTS_PR_SPAM_DISTRIBUTED_EXTREME]];
const PR_REPOS_DAY_RAMP = [[CONFIG.PR_REPOS_DAY_HIGH, CONFIG.POINTS_PR_REPOS_DAY_HIGH], [CONFIG.PR_REPOS_DAY_EXTREME, CONFIG.POINTS_PR_REPOS_DAY_EXTREME]];
function countPushAccessPRs(prs, pushAccessRepos) {
	return prs.filter((pr) => pushAccessRepos.has(pr.repo)).length;
}
/**
* PRs to many different projects in one day. No person switches between
* that many projects so fast.
*/
function detectPRRepoSpread(prs) {
	const day = densestDistinctWindow(prs, eventTime, (pr) => pr.repo, 24);
	if (day.distinct < CONFIG.PR_REPOS_DAY_HIGH) return [];
	return [{
		id: "pr-repos-day",
		points: rampPoints(day.distinct, PR_REPOS_DAY_RAMP),
		group: "pr-volume",
		amplifiable: true,
		facts: {
			repos: day.distinct,
			prs: day.items.length
		},
		events: day.items
	}];
}
/**
* The busiest 24 hours and the busiest 7 days anywhere in the data, not the
* last 24 hours or 7 days before today. The speed is the signal, not the total.
*
* PRs to repos the account can push to still count. A maintainer who opens
* this many PRs likely uses automation too. We only report how many there
* were, so the reader has the context.
*/
function detectPRBursts(prs, pushAccessRepos) {
	const flags = [];
	const day = densestEventWindow(prs, 24);
	if (day.count >= CONFIG.PRS_DAY_EXTREME) flags.push({
		id: "pr-volume-day",
		points: CONFIG.POINTS_PRS_DAY_EXTREME,
		group: "pr-volume",
		amplifiable: true,
		facts: {
			prs: day.count,
			pushAccessPRs: countPushAccessPRs(day.items, pushAccessRepos)
		},
		events: day.items
	});
	const week = densestEventWindow(prs, 168);
	const weekLevel = levelFor(week.count, PR_WEEK_LEVELS);
	if (weekLevel) flags.push({
		id: weekLevel.id,
		points: rampPoints(week.count, PR_WEEK_RAMP),
		group: "pr-volume",
		amplifiable: true,
		facts: {
			prs: week.count,
			pushAccessPRs: countPushAccessPRs(week.items, pushAccessRepos)
		},
		events: week.items
	});
	flags.push(...detectPRRepoSpread(prs));
	return flags;
}
/**
* Many PRs spread over many repositories. Long-time contributors reach these
* totals too, so the PRs must also come fast: many per week on average, or a
* very busy month. More PRs in the busiest 30 days give more points.
*/
function detectDistributedPRs(prs) {
	if (prs.length < CONFIG.PRS_SPAM_VOLUME) return [];
	const repos = new Set(prs.map((pr) => pr.repo));
	if (repos.size < CONFIG.REPOS_SPAM_SPREAD) return [];
	const weeks = spanDays(prs.map(eventTime)) / 7;
	const perWeek = weeks > 0 ? prs.length / weeks : Number.POSITIVE_INFINITY;
	const busiest30Days = densestEventWindow(prs, 720).count;
	if (!(perWeek >= CONFIG.PRS_SPAM_DENSITY_PER_WEEK || busiest30Days >= CONFIG.PRS_SPAM_ROLLING_30DAYS)) return [];
	return [{
		id: "pr-distributed",
		points: rampPoints(busiest30Days, PR_DISTRIBUTED_RAMP),
		group: "pr-volume",
		amplifiable: true,
		facts: {
			prs: prs.length,
			repos: repos.size,
			perWeek: weeks > 0 ? perWeek : 0,
			busiest30Days
		},
		events: prs
	}];
}
function detectExtremeAndDistributedPRSpam(events, pushAccessRepos) {
	if (events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const prs = events.filter(isOpenedPR);
	const bursts = detectPRBursts(prs, pushAccessRepos);
	if (bursts.length > 0) return bursts;
	return detectDistributedPRs(prs);
}
/**
* Count back-to-back pushes to the same repository that land within a few
* minutes of each other. People push in quick bursts too (fixing a failing CI
* run, for example), so only a very high number of pairs counts.
*
* Pushes to different repositories are left out: deploy scripts and monorepo
* tools push to many repositories at once, which says little about who is
* pushing.
*/
function detectPushBurst(events) {
	const pushes = toTimeline(events.filter((event) => event.type === "push"));
	if (pushes.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	let pairs = 0;
	const burstIndexes = /* @__PURE__ */ new Set();
	for (let i = 1; i < pushes.length; i++) {
		const previous = pushes[i - 1];
		const current = pushes[i];
		if (!previous || !current || previous.event.repo !== current.event.repo) continue;
		if (Math.trunc(secondsBetween(previous.time, current.time)) <= CONFIG.TIGHT_COMMIT_SECONDS) {
			pairs++;
			burstIndexes.add(i - 1);
			burstIndexes.add(i);
		}
	}
	if (pairs < CONFIG.TIGHT_COMMIT_THRESHOLD_GLOBAL) return [];
	const burstPushes = pushes.filter((_, index) => burstIndexes.has(index)).map((entry) => entry.event);
	return [{
		id: "push-burst",
		points: CONFIG.POINTS_TIGHT_BURST,
		group: "timing",
		amplifiable: true,
		facts: {
			pairs,
			pushes: burstIndexes.size
		},
		events: burstPushes
	}];
}
/**
* The longest run of PRs where each one came within RAPID_PR_MAX_GAP_SECONDS of
* the one before. The PRs must be sorted oldest first.
*/
function longestRapidRun(prs) {
	let longest = {
		pairs: 0,
		maxGapSeconds: 0,
		start: 0,
		end: 0
	};
	let current = { ...longest };
	for (let i = 1; i < prs.length; i++) {
		const gapSeconds = Math.trunc(secondsBetween(prs[i - 1]?.time ?? 0, prs[i]?.time ?? 0));
		if (gapSeconds <= CONFIG.RAPID_PR_MAX_GAP_SECONDS) current = {
			pairs: current.pairs + 1,
			maxGapSeconds: Math.max(current.maxGapSeconds, gapSeconds),
			start: current.start,
			end: i
		};
		else current = {
			pairs: 0,
			maxGapSeconds: 0,
			start: i,
			end: i
		};
		if (current.pairs > longest.pairs) longest = current;
	}
	return longest;
}
/**
* Several PRs to the same repository, each within a minute or so of the last:
* faster than anyone can write, test and describe a change.
*/
function detectRapidPRSpam(events, isEstablished) {
	const minPRs = isEstablished ? CONFIG.RAPID_PR_SPAM_MIN_PRS_ESTABLISHED : CONFIG.RAPID_PR_SPAM_MIN_PRS;
	const prs = events.filter(isOpenedPR);
	if (prs.length < minPRs) return [];
	const prsByRepo = groupBy(toTimeline(prs), (pr) => pr.event.repo);
	let fastest;
	for (const [repo, repoPRs] of prsByRepo) {
		if (repoPRs.length < minPRs) continue;
		const run = longestRapidRun(repoPRs);
		if (!fastest || run.pairs > fastest.pairs) fastest = {
			...run,
			repo,
			prs: repoPRs
		};
	}
	if (!fastest || fastest.pairs < minPRs - 1) return [];
	const runPRs = fastest.prs.slice(fastest.start, fastest.end + 1).map((pr) => pr.event);
	return [{
		id: "rapid-prs",
		points: CONFIG.POINTS_RAPID_PR_SPAM,
		group: "branch-pr",
		amplifiable: true,
		facts: {
			prs: fastest.pairs + 1,
			minPRs,
			repo: fastest.repo,
			maxGapSeconds: fastest.maxGapSeconds
		},
		events: runPRs
	}];
}
const CREATE_BURST_LEVELS = [{
	min: CONFIG.CREATE_BURST_HIGH,
	id: "repo-creation-high"
}, {
	min: CONFIG.CREATE_BURST_EXTREME,
	id: "repo-creation-extreme"
}];
const CREATE_BURST_RAMP = [[CONFIG.CREATE_BURST_HIGH, CONFIG.POINTS_CREATE_BURST_HIGH], [CONFIG.CREATE_BURST_EXTREME, CONFIG.POINTS_CREATE_BURST_EXTREME]];
/** Many new repositories within one day. Branches and tags do not count. */
function detectRepositoryCreationBurst(events) {
	if (events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const created = events.filter(isRepoCreation);
	if (created.length < CONFIG.CREATE_EVENTS_MIN) return [];
	const burst = densestEventWindow(created, 24);
	const level = levelFor(burst.count, CREATE_BURST_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: rampPoints(burst.count, CREATE_BURST_RAMP),
		group: "repo-creation",
		amplifiable: true,
		facts: {
			created: burst.count,
			totalCreated: created.length
		},
		events: burst.items
	}];
}
const SELF_CLOSED_RAMP = [
	[CONFIG.CLOSED_PR_SPAM_MIN, CONFIG.POINTS_CLOSED_PR_SPAM],
	[CONFIG.CLOSED_PR_VOLUME_HIGH, CONFIG.POINTS_CLOSED_PR_SPAM_HIGH],
	[CONFIG.CLOSED_PR_VOLUME_EXTREME, CONFIG.POINTS_CLOSED_PR_SPAM_EXTREME]
];
function prKeyOf(event) {
	const number = event.pullRequest?.number;
	return number === void 0 ? void 0 : `${event.repo}#${number}`;
}
/**
* Pair each PR the account opened with the first time it closed that PR. The
* events only hold what the account did, so seeing both means it did both. A
* merge is not a close.
*
* Times are in whole seconds, so a script can open and close a PR at the same
* time. Reading every opened PR first keeps the order of those two irrelevant.
*/
function selfClosedPRsOf(events) {
	const timeline = toTimeline(events);
	const openedByPR = /* @__PURE__ */ new Map();
	for (const entry of timeline) {
		const key = prKeyOf(entry.event);
		if (key !== void 0 && isOpenedPR(entry.event)) openedByPR.set(key, entry);
	}
	const selfClosed = /* @__PURE__ */ new Map();
	for (const entry of timeline) {
		const { event, time } = entry;
		const key = prKeyOf(event);
		const isClosed = event.type === "pull-request" && event.action === "closed";
		if (key === void 0 || !isClosed || selfClosed.has(key)) continue;
		const opened = openedByPR.get(key);
		if (opened && opened.time <= time) {
			const minutesOpen = minutesBetween(opened.time, time);
			selfClosed.set(key, {
				opened,
				closed: entry,
				minutesOpen
			});
		}
	}
	return [...selfClosed.values()];
}
/**
* PRs the account opens on other people's repos and closes again within
* minutes, over and over, across several projects. Closing your own PR now and
* then is normal, and so is retrying a lot in one project, so it has to be
* fast, repeated and spread out at the same time.
*/
function detectSelfClosedSpam(externalEvents, isEstablished) {
	const minClosed = isEstablished ? CONFIG.CLOSED_PR_SPAM_MIN_ESTABLISHED : CONFIG.CLOSED_PR_SPAM_MIN;
	const fastClosed = selfClosedPRsOf(externalEvents).filter((pr) => pr.minutesOpen <= CONFIG.SELF_CLOSED_MAX_MINUTES);
	const repos = new Set(fastClosed.map((pr) => pr.closed.event.repo));
	const owners = new Set([...repos].map((repo) => ownerOf(repo).toLowerCase()));
	if (!(fastClosed.length >= minClosed && owners.size >= CONFIG.SELF_CLOSED_OWNER_SPREAD)) return [];
	return [{
		id: "self-closed-spray",
		points: rampPoints(fastClosed.length, SELF_CLOSED_RAMP),
		group: "pr-outcome",
		amplifiable: true,
		facts: {
			closed: fastClosed.length,
			minClosed,
			repos: repos.size,
			owners: owners.size,
			maxMinutesOpen: CONFIG.SELF_CLOSED_MAX_MINUTES
		},
		events: fastClosed.flatMap((pr) => [pr.opened.event, pr.closed.event]),
		connections: fastClosed.map((pr) => ({
			from: pr.opened.event,
			to: pr.closed.event
		}))
	}];
}
const STAR_LEVELS = [{
	min: CONFIG.WATCH_SPAM_REPOS_HIGH,
	id: "star-spray-high"
}, {
	min: CONFIG.WATCH_SPAM_REPOS_EXTREME,
	id: "star-spray-extreme"
}];
const WATCH_RAMP = [[CONFIG.WATCH_SPAM_REPOS_HIGH, CONFIG.POINTS_WATCH_SPAM_HIGH], [CONFIG.WATCH_SPAM_REPOS_EXTREME, CONFIG.POINTS_WATCH_SPAM_EXTREME]];
/** Starring dozens of repositories in one day is how star farms work. */
function detectWatchActivity(events) {
	const stars = events.filter((event) => event.type === "star");
	if (stars.length < CONFIG.WATCH_SPAM_MIN_EVENTS) return [];
	const burst = densestDistinctWindow(stars, eventTime, (star) => star.repo, CONFIG.WATCH_SPAM_WINDOW_HOURS);
	const level = levelFor(burst.distinct, STAR_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: rampPoints(burst.distinct, WATCH_RAMP),
		group: "watch",
		amplifiable: true,
		facts: {
			repos: burst.distinct,
			windowMinutes: spanMinutes(burst.items.map(eventTime)),
			totalStars: stars.length
		},
		events: burst.items
	}];
}
const YOUNG_PR_VOLUME_LEVELS = [
	{
		min: CONFIG.YOUNG_PRS_PER_DAY_HIGH,
		id: "young-pr-volume-high",
		points: CONFIG.POINTS_YOUNG_PR_VOLUME_HIGH
	},
	{
		min: CONFIG.YOUNG_PRS_PER_DAY_EXTREME,
		id: "young-pr-volume-extreme",
		points: CONFIG.POINTS_YOUNG_PR_VOLUME_EXTREME
	},
	{
		min: CONFIG.YOUNG_PRS_PER_DAY_SEVERE,
		id: "young-pr-volume-extreme",
		points: CONFIG.POINTS_YOUNG_PR_VOLUME_SEVERE
	}
];
const REPO_SPREAD_LEVELS = [{
	min: CONFIG.REPO_SPREAD_HIGH,
	id: "repo-spread-high",
	points: CONFIG.POINTS_WIDE_REPO_SPREAD_YOUNG
}, {
	min: CONFIG.REPO_SPREAD_EXTREME,
	id: "repo-spread-extreme",
	points: CONFIG.POINTS_EXTREME_REPO_SPREAD_YOUNG
}];
/** Event types where the account takes part in a project beyond its own code. */
const ENGAGEMENT_TYPES = /* @__PURE__ */ new Set([
	"issue",
	"issue-comment",
	"star",
	"review",
	"review-comment",
	"commit-comment"
]);
/** Many PRs per day, on average, over the days the PRs cover. */
function detectYoungPRVolume(prs) {
	if (prs.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const days = Math.max(1, Math.trunc(spanDays(prs.map(eventTime))));
	const perDay = prs.length / days;
	const level = levelFor(perDay, YOUNG_PR_VOLUME_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: level.points,
		group: "pr-volume",
		amplifiable: true,
		facts: {
			prs: prs.length,
			spanDays: days,
			perDay
		},
		events: prs
	}];
}
/**
* Activity on many other people's repositories. Only young accounts are
* checked: established open source developers often contribute widely.
*/
function detectRepoSpread(external) {
	const repos = new Set(external.map((event) => event.repo));
	const level = levelFor(repos.size, REPO_SPREAD_LEVELS);
	if (!level) return [];
	return [{
		id: level.id,
		points: level.points,
		group: "repo-spread",
		amplifiable: true,
		facts: {
			repos: repos.size,
			externalEvents: external.length
		},
		events: external
	}];
}
/** The busiest day, or else the busiest week, of PRs to other people's repos. */
function detectExternalPRBursts(externalPRs) {
	const day = densestEventWindow(externalPRs, 24);
	if (day.count >= CONFIG.PRS_TODAY_EXTREME) return [{
		id: "external-pr-day",
		points: CONFIG.POINTS_PR_BURST,
		group: "pr-volume",
		amplifiable: true,
		facts: { prs: day.count },
		events: day.items
	}];
	const week = densestEventWindow(externalPRs, 168);
	if (week.count >= CONFIG.PRS_WEEK_HIGH) return [{
		id: "external-pr-week",
		points: CONFIG.POINTS_HIGH_PR_FREQUENCY,
		group: "pr-volume",
		amplifiable: true,
		facts: { prs: week.count },
		events: week.items
	}];
	return [];
}
/**
* Nearly everything happens on other people's repos, with few of its own.
* A new account that works mostly in one organization's repos is a new team
* member, not a drive-by, so it is left alone.
*/
function detectExternalFocus(events, external, externalPRs, reposCount) {
	if (hasHomeOwner(external)) return [];
	const flags = [];
	const hasFewRepos = reposCount < CONFIG.PERSONAL_REPOS_LOW;
	if (hasFewRepos && externalPRs.length >= CONFIG.EXTERNAL_PRS_MIN) flags.push({
		id: "external-contributor",
		points: CONFIG.POINTS_PR_ONLY_CONTRIBUTOR,
		group: "external-focus",
		amplifiable: true,
		facts: {
			externalPRs: externalPRs.length,
			ownRepos: reposCount
		},
		events: externalPRs
	});
	const ratio = external.length / events.length;
	if (hasFewRepos && external.length > 0 && ratio >= CONFIG.FOREIGN_RATIO_HIGH) flags.push({
		id: "mostly-external",
		points: CONFIG.POINTS_EXTERNAL_FOCUS,
		group: "external-focus",
		amplifiable: true,
		facts: {
			ratio,
			externalEvents: external.length,
			totalEvents: events.length,
			ownRepos: reposCount
		},
		events: external
	});
	return flags;
}
/**
* People who contribute to other projects usually also file issues, comment,
* review or star along the way. A young account that only sends PRs is
* contributing without taking part.
*/
function detectLimitedEngagement(events, externalPRs) {
	if (events.some((event) => ENGAGEMENT_TYPES.has(event.type)) || externalPRs.length < CONFIG.LIMITED_ENGAGEMENT_MIN_PRS) return [];
	return [{
		id: "limited-engagement",
		points: CONFIG.POINTS_LIMITED_ENGAGEMENT,
		group: "engagement",
		amplifiable: true,
		facts: { externalPRs: externalPRs.length },
		events: externalPRs
	}];
}
/** Checks that only make sense for accounts that are a few weeks old. */
function detectYoungAccountActivity(events, reposCount, isNewOrYoungAccount, accountName) {
	if (!isNewOrYoungAccount || events.length < CONFIG.MIN_EVENTS_FOR_ANALYSIS) return [];
	const prs = events.filter(isOpenedPR);
	const external = externalEventsOf(events, accountName);
	const externalPRs = external.filter(isOpenedPR);
	return [
		...detectYoungPRVolume(prs),
		...detectRepoSpread(external),
		...detectExternalPRBursts(externalPRs),
		...detectExternalFocus(events, external, externalPRs, reposCount),
		...detectLimitedEngagement(events, externalPRs)
	];
}
/**
* No repositories of its own, and every event on someone else's repos.
*
* People who work for an organization often keep no public repos and do all
* their work in the organization's repos. When most of the activity happens
* under one owner, the account has a home there, so it is not flagged.
*/
function detectZeroReposActivity(reposCount, externalEvents, events) {
	if (!(reposCount === 0 && externalEvents.length === events.length) || events.length < CONFIG.ZERO_REPOS_MIN_EVENTS || hasHomeOwner(externalEvents)) return [];
	return [{
		id: "zero-repos-external",
		points: CONFIG.POINTS_ZERO_REPOS_ACTIVE + CONFIG.POINTS_NO_PERSONAL_ACTIVITY,
		group: "external-focus",
		amplifiable: true,
		facts: {
			externalEvents: externalEvents.length,
			totalEvents: events.length
		},
		events: externalEvents
	}];
}
function getBountyMultiplier(events) {
	const prSignal = getBountyPRSignal(events);
	if (!prSignal) return;
	return prSignal === "high" ? CONFIG.BOUNTY_MULTIPLIER_HIGH : CONFIG.BOUNTY_MULTIPLIER_LOW;
}
/**
* Add up the points from all flags.
*
* Flags in the same group are about the same behaviour, so we do not add them
* all up. Only the biggest one counts fully. The other ones count less, by
* CONFIG.EXTRA_FLAG_WEIGHT. Flags in different groups are about different
* things, so those we do add up.
*/
function scoreFlags(flags, { bountyMultiplier = 1 } = {}) {
	const scored = flags.map((flag) => ({
		...flag,
		effectivePoints: flag.amplifiable ? Math.round(flag.points * bountyMultiplier) : flag.points
	}));
	const groups = [];
	let total = 0;
	for (const [group, groupFlags] of groupBy(scored, (flag) => flag.group)) {
		const points = groupFlags.map((flag) => flag.effectivePoints ?? 0);
		const rawPoints = points.reduce((sum, value) => sum + value, 0);
		const strongest = points.reduce((max, value) => Math.max(max, value), 0);
		const extraFlags = rawPoints - strongest;
		const groupPoints = Math.round(strongest + extraFlags * CONFIG.EXTRA_FLAG_WEIGHT);
		groups.push({
			group,
			flagCount: groupFlags.length,
			rawPoints,
			points: groupPoints
		});
		total += groupPoints;
	}
	groups.sort((a, b) => b.points - a.points);
	return {
		total,
		groups,
		flags: scored
	};
}
/**
* Make the final score from the penalty. 100 means human, 0 means automation.
*
* Nothing gives points back. If the volume and speed look like automation,
* other activity does not make up for it.
*/
function humanScore(penalty) {
	return Math.min(100, Math.max(0, 100 - penalty));
}
/**
* When any check proves AI use (agent posts, agent branches, posts that say
* an AI wrote them), the account uses automation, so the score stays below
* "organic": at most "mixed". The proof itself takes no points. If the
* account also behaves like spam, or uses AI too much, other flags have
* already taken the score lower, down to "automation".
*/
function capForAIAttribution(score, flags) {
	if (!flags.some((flag) => flag.group === "ai-attribution")) return score;
	return Math.min(score, CONFIG.THRESHOLD_HUMAN - 1);
}
/**
* Describe the list of events we look at.
*
* `saturated` is true when the platform gave us as many events as it ever gives
* (`eventCap`). When that happens, the account did more than we can see, so any
* count we make from this list is a minimum, not the real number.
*
* `ignoredEventCount` is how many events we were given but left out. They still
* count toward `saturated`, because the platform did return them.
*/
function analyzeWindow(events, eventCap, ignoredEventCount = 0) {
	const range = timeRange(events.map(eventTime));
	const receivedCount = events.length + ignoredEventCount;
	const saturated = eventCap !== void 0 && receivedCount >= eventCap;
	if (!range) return {
		eventCount: events.length,
		spanDays: 0,
		firstEventAt: null,
		lastEventAt: null,
		saturated,
		ignoredEventCount
	};
	return {
		eventCount: events.length,
		spanDays: daysBetween(range.start, range.end),
		firstEventAt: toISO(range.start),
		lastEventAt: toISO(range.end),
		saturated,
		ignoredEventCount
	};
}
function classificationFor(score, window, confidence) {
	if (score < CONFIG.THRESHOLD_SUSPICIOUS) return "automation";
	if (score < CONFIG.THRESHOLD_HUMAN) return "mixed";
	if (!(window.eventCount >= CONFIG.MIN_EVENTS_FOR_CLASSIFICATION && confidence >= CONFIG.CONFIDENCE_MIN_FOR_RESULT)) return "insufficient-data";
	return "organic";
}
/**
* The events the checks look at. With the "read-only" scope, events in repos
* the account can push to are left out.
*/
function eventsToCheck(events, pushAccessRepos, scope) {
	if (scope === "read-only") return events.filter((event) => {
		return !pushAccessRepos.has(event.repo);
	});
	return events;
}
/**
* Run every check on an account and score it. `classify` and `report` both
* start from this, and each returns the part its caller asked for.
*/
function analyze({ account, events, eventCap }, { scope = "all" } = {}) {
	const login = account.login;
	const reposCount = account.publicRepos;
	const allRepoEvents = events.filter((event) => event.repo);
	const pushAccessRepos = pushAccessReposOf(allRepoEvents, login);
	const repoEvents = eventsToCheck(allRepoEvents, pushAccessRepos, scope);
	const ignoredEventCount = allRepoEvents.length - repoEvents.length;
	const externalEvents = externalEventsOf(repoEvents, login);
	const accountAge = Math.trunc(daysBetween(toTime(account.createdAt), Date.now()));
	const isYoung = accountAge < CONFIG.AGE_YOUNG_ACCOUNT;
	const window = analyzeWindow(repoEvents, eventCap, ignoredEventCount);
	const timezone = estimateUtcOffset(repoEvents);
	const tzOffset = timezone.offsetHours;
	const dormancy = detectDormancy(repoEvents, accountAge, reposCount, window);
	const isEstablished = accountAge >= CONFIG.AGE_ESTABLISHED_ACCOUNT && !dormancy.isDormantReactivation;
	const flags = [
		...detectAccountAge(accountAge),
		...dormancy.flags,
		...detectZeroReposActivity(reposCount, externalEvents, repoEvents),
		...detectRepositoryCreationBurst(repoEvents),
		...detectInhumanActivityPattern(repoEvents),
		...detectNarrowActivityFocus(repoEvents),
		...detectCommentSpam(repoEvents),
		...detectWatchActivity(repoEvents),
		...detectBranchPRAutomation(repoEvents, isEstablished, login),
		...detectRapidPRSpam(repoEvents, isEstablished),
		...detectSelfClosedSpam(externalEvents, isEstablished),
		...detectForkActivity(repoEvents, tzOffset),
		...detectForkCombinedActivity(repoEvents),
		...detectCodingMarathons(repoEvents, tzOffset),
		...detectYoungAccountActivity(repoEvents, reposCount, isYoung, login),
		...detectPushBurst(repoEvents),
		...detectExtremeAndDistributedPRSpam(repoEvents, pushAccessRepos),
		...detectCommentBeforePR(repoEvents, login),
		...detectBountyRepoPRs(repoEvents),
		...detectBountyLabelInfrastructure(repoEvents),
		...detectAIAgentBranchPrefix(repoEvents),
		...detectAIAgentApp(repoEvents),
		...detectAIVolume(repoEvents)
	];
	const scored = scoreFlags(flags, { bountyMultiplier: getBountyMultiplier(repoEvents) ?? 1 });
	const score = capForAIAttribution(humanScore(scored.total), flags);
	const confidence = calculateConfidence(window);
	return {
		score,
		classification: classificationFor(score, window, confidence),
		confidence,
		isBountyHunter: hasBountyRepoEngagement(repoEvents),
		isGitHubApp: account.isApp === true || events.some((event) => event.actorIsApp === true),
		flags: scored.flags,
		groups: scored.groups,
		window,
		timezone,
		profile: {
			age: accountAge,
			repos: reposCount
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@unveil+identity@3.3.1/node_modules/@unveil/identity/dist/report.mjs
/** A ratio from 0 to 1 as a whole percentage, like "85%". */
function percent(ratio) {
	return `${Math.round(ratio * 100)}%`;
}
/** Round to one decimal place, keeping it a number. */
function oneDecimal(value) {
	return parseFloat(value.toFixed(1));
}
/** "1 day", "2 days". */
function plural(count, word) {
	return `${count} ${word}${count === 1 ? "" : "s"}`;
}
/** Words for a sentence: "Codex", "Claude and Cursor", "A, B and C". */
function wordList(words) {
	if (words.length <= 1) return words.join("");
	return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}
/**
* Describe how long a burst lasted, in words.
*
* Uses minutes for short bursts so we never report "0 hours" for something
* like twenty stars in forty minutes.
*/
function formatWindowDuration(minutes) {
	if (minutes < 1) return "under a minute";
	if (minutes < 90) return plural(Math.round(minutes), "minute");
	return plural(Math.round(minutes / 60), "hour");
}
/** A short span like "3d", or "2h" when it is under a day. */
function formatShortSpan(days, minutes) {
	if (days > 0) return `${days}d`;
	return `${Math.max(1, Math.ceil(minutes / 60))}h`;
}
/** ", with spike days of 14, 12 and 10 closures each", or "" without spikes. */
function describeSpikeDays(spikeDays) {
	if (spikeDays.length === 0) return "";
	if (spikeDays.length === 1) return `, with a spike of ${spikeDays[0]} closures on one day`;
	return `, with spike days of ${spikeDays.slice(0, -1).join(", ")} and ${spikeDays[spikeDays.length - 1]} closures each`;
}
/** The name people know an AI agent app by, like "Codex". */
function agentName(app) {
	return AI_AGENT_APPS.get(app) ?? app;
}
/**
* The words for every flag, by flag id. The checks only record numbers, so
* this is the one place where flags turn into text.
*/
const FLAG_TEXT = {
	"new-account": ({ ageDays }) => ({
		label: "Recently created",
		detail: `Account is ${ageDays} days old`,
		data: [{
			label: "Account age (days)",
			value: ageDays,
			threshold: CONFIG.AGE_NEW_ACCOUNT
		}]
	}),
	"young-account": ({ ageDays }) => ({
		label: "Young account",
		detail: `Account is ${ageDays} days old`,
		data: [{
			label: "Account age (days)",
			value: ageDays,
			threshold: CONFIG.AGE_YOUNG_ACCOUNT
		}]
	}),
	"dormant-reactivation": ({ ageDays, repos, events, spanDays }) => ({
		label: "Old account, all activity is recent",
		detail: `The account is ${ageDays} days old with ${repos} repositories, but all ${events} events we can see happened in the space of ${spanDays.toFixed(1)} days`,
		data: [
			{
				label: "Account age (days)",
				value: ageDays,
				threshold: CONFIG.DORMANCY_INFERRED_MIN_AGE_DAYS
			},
			{
				label: "Observed activity span (days)",
				value: oneDecimal(spanDays),
				threshold: CONFIG.DORMANCY_INFERRED_MAX_SPAN_DAYS
			},
			{
				label: "Public repos",
				value: repos,
				threshold: CONFIG.DORMANCY_INFERRED_MAX_REPOS
			}
		]
	}),
	"zero-repos-external": ({ externalEvents, totalEvents }) => ({
		label: "Only active on other people's repos",
		detail: `No personal repos, all ${totalEvents} events are on repos they don't own`,
		data: [
			{
				label: "Personal repos",
				value: 0
			},
			{
				label: "External events",
				value: externalEvents
			},
			{
				label: "Total events",
				value: totalEvents
			}
		]
	}),
	"repo-creation-extreme": ({ created, totalCreated }) => ({
		label: "Many repos created in one day",
		detail: `${created} repositories created within 24 hours`,
		data: [{
			label: "Repos created in 24h",
			value: created,
			threshold: CONFIG.CREATE_BURST_EXTREME
		}, {
			label: "Total repo creations",
			value: totalCreated
		}]
	}),
	"repo-creation-high": ({ created, totalCreated }) => ({
		label: "Several repos created in one day",
		detail: `${created} repositories created within 24 hours`,
		data: [{
			label: "Repos created in 24h",
			value: created,
			threshold: CONFIG.CREATE_BURST_HIGH
		}, {
			label: "Total repo creations",
			value: totalCreated
		}]
	}),
	"always-active": ({ windowStart, hoursActive, longestRestHours, events }) => {
		const rest = longestRestHours.toFixed(1);
		return {
			label: "24/7 activity pattern",
			detail: `Active in ${hoursActive} of 24 hours, with the longest break being only ${rest} hours`,
			data: [
				{
					label: "Window start",
					value: windowStart
				},
				{
					label: "Hours active",
					value: hoursActive,
					threshold: CONFIG.HOURS_ACTIVE_EXTREME
				},
				{
					label: "Longest rest (hours)",
					value: parseFloat(rest),
					threshold: CONFIG.REST_GAP_MIN_HOURS
				},
				{
					label: "Events in window",
					value: events
				}
			]
		};
	},
	"coding-streak": ({ streakDays, uniformDays }) => ({
		label: "Long coding days in a row",
		detail: `${streakDays} days in a row with ${CONFIG.HOURS_PER_DAY_INHUMAN}+ hours of coding`,
		data: [
			{
				label: "Days in a row",
				value: streakDays,
				threshold: CONFIG.CONSECUTIVE_INHUMAN_DAYS_EXTREME
			},
			{
				label: "Hours/day threshold",
				value: CONFIG.HOURS_PER_DAY_INHUMAN
			},
			{
				label: "Total uniform days",
				value: uniformDays
			}
		]
	}),
	"coding-marathons": ({ uniformDays }) => ({
		label: "Frequent long coding days",
		detail: `${uniformDays} days with ${CONFIG.HOURS_PER_DAY_INHUMAN}+ hours of coding and uniform hourly distribution`,
		data: [{
			label: "Uniform-distribution days",
			value: uniformDays,
			threshold: CONFIG.FREQUENT_MARATHON_DAYS
		}, {
			label: "Hours/day threshold",
			value: CONFIG.HOURS_PER_DAY_INHUMAN
		}]
	}),
	"push-burst": ({ pairs, pushes }) => ({
		label: "High push frequency",
		detail: `${pairs} consecutive same-repo push pairs within ${Math.round(CONFIG.TIGHT_COMMIT_SECONDS / 60)} min of each other (${pushes} pushes involved)`,
		data: [
			{
				label: "Rapid push pairs",
				value: pairs,
				threshold: CONFIG.TIGHT_COMMIT_THRESHOLD_GLOBAL
			},
			{
				label: "Pushes involved",
				value: pushes
			},
			{
				label: "Max interval (s)",
				value: CONFIG.TIGHT_COMMIT_SECONDS
			}
		]
	}),
	"narrow-activity": ({ eventTypes, entropy }) => ({
		label: "Narrow activity focus",
		detail: `Only ${eventTypes} kinds of activity, and none of it involves other people`,
		data: [
			{
				label: "Distinct event types",
				value: eventTypes,
				threshold: CONFIG.DIVERSITY_MAX_EVENT_TYPES
			},
			{
				label: "Activity entropy",
				value: parseFloat(entropy.toFixed(2)),
				threshold: CONFIG.DIVERSITY_MAX_ENTROPY
			},
			{
				label: "Has social interactions",
				value: false
			},
			{
				label: "Has watch activity",
				value: false
			}
		]
	}),
	"issue-comment-spray-extreme": ({ comments, repos, windowMinutes }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "Rapid comments across repositories",
			detail: `${comments} comments to ${repos} different repos in ${duration}`,
			data: [
				{
					label: "Comments in window",
					value: comments
				},
				{
					label: "Distinct repos",
					value: repos,
					threshold: CONFIG.ISSUE_COMMENT_SPRAY_EXTREME
				},
				{
					label: "Window duration",
					value: duration
				}
			]
		};
	},
	"issue-comment-spray-high": ({ comments, repos, windowMinutes }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "High comment frequency across repos",
			detail: `${comments} comments to ${repos} different repos in ${duration}`,
			data: [
				{
					label: "Comments in window",
					value: comments
				},
				{
					label: "Distinct repos",
					value: repos,
					threshold: CONFIG.ISSUE_COMMENT_SPRAY_HIGH
				},
				{
					label: "Window duration",
					value: duration
				}
			]
		};
	},
	"pr-comment-spray-extreme": ({ comments, prs, windowMinutes }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "Rapid PR review comments",
			detail: `${comments} comments on ${prs} different PRs in ${duration}`,
			data: [
				{
					label: "Comments in window",
					value: comments
				},
				{
					label: "Distinct PRs",
					value: prs,
					threshold: CONFIG.PR_COMMENT_SPRAY_EXTREME
				},
				{
					label: "Window duration",
					value: duration
				}
			]
		};
	},
	"pr-comment-spray-high": ({ comments, prs, windowMinutes }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "High PR comment frequency",
			detail: `${comments} comments on ${prs} different PRs in ${duration}`,
			data: [
				{
					label: "Comments in window",
					value: comments
				},
				{
					label: "Distinct PRs",
					value: prs,
					threshold: CONFIG.PR_COMMENT_SPRAY_HIGH
				},
				{
					label: "Window duration",
					value: duration
				}
			]
		};
	},
	"comment-pr-fast": ({ repos, fastestSeconds }) => ({
		label: "Issue comment and PR within minutes",
		detail: `Commented on an issue and opened a PR to the same repo within ${CONFIG.COMMENT_BEFORE_PR_VERY_FAST_MINUTES} minutes, in ${repos} repositories (the fastest took ${fastestSeconds}s)`,
		data: [
			{
				label: "Repos with a fast comment then PR",
				value: repos,
				threshold: CONFIG.COMMENT_BEFORE_PR_VERY_FAST_MIN_REPOS
			},
			{
				label: "Shortest gap (s)",
				value: fastestSeconds
			},
			{
				label: "Window (min)",
				value: CONFIG.COMMENT_BEFORE_PR_VERY_FAST_MINUTES
			}
		]
	}),
	"star-spray-extreme": ({ repos, windowMinutes, totalStars }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "Very high starring rate",
			detail: `${repos} repositories starred within ${duration}`,
			data: [
				{
					label: "Repos starred in window",
					value: repos,
					threshold: CONFIG.WATCH_SPAM_REPOS_EXTREME
				},
				{
					label: "Window duration",
					value: duration
				},
				{
					label: "Total star events",
					value: totalStars
				}
			]
		};
	},
	"star-spray-high": ({ repos, windowMinutes, totalStars }) => {
		const duration = formatWindowDuration(windowMinutes);
		return {
			label: "High starring rate",
			detail: `${repos} repositories starred within ${duration}`,
			data: [
				{
					label: "Repos starred in window",
					value: repos,
					threshold: CONFIG.WATCH_SPAM_REPOS_HIGH
				},
				{
					label: "Window duration",
					value: duration
				},
				{
					label: "Total star events",
					value: totalStars
				}
			]
		};
	},
	"branch-pr-pattern": ({ pairs, minPairs, branches, ownBranches, ratio, minRatio, maxGapSeconds }) => ({
		label: "Branch then PR within seconds",
		detail: `${pairs} branches in the account's own repositories followed by PRs within ${maxGapSeconds}s, out of ${branches} branches created in total`,
		data: [
			{
				label: "Branches followed by a PR",
				value: pairs,
				threshold: minPairs
			},
			{
				label: "Total branches",
				value: branches
			},
			{
				label: "Branches in own repos",
				value: ownBranches
			},
			{
				label: "Automation ratio",
				value: percent(ratio),
				threshold: percent(minRatio)
			},
			{
				label: "Max time from branch to PR (s)",
				value: maxGapSeconds,
				threshold: CONFIG.BRANCH_PR_TIME_WINDOW_SECONDS
			}
		]
	}),
	"fork-pr-pattern": ({ pairs, minPairs, branches, ratio, minRatio, maxGapSeconds }) => ({
		label: "Fork branch then PR within seconds",
		detail: `${pairs} fork branches followed by upstream PRs within ${maxGapSeconds}s, out of ${branches} branches created in total`,
		data: [
			{
				label: "Fork branches followed by a PR",
				value: pairs,
				threshold: minPairs
			},
			{
				label: "Total branches",
				value: branches
			},
			{
				label: "Automation ratio",
				value: percent(ratio),
				threshold: percent(minRatio)
			},
			{
				label: "Max time from branch to PR (s)",
				value: maxGapSeconds,
				threshold: CONFIG.BRANCH_PR_TIME_WINDOW_SECONDS
			}
		]
	}),
	"rapid-prs": ({ prs, minPRs, repo, maxGapSeconds }) => ({
		label: "Fast PRs to one repo",
		detail: `${prs} PRs opened to ${repo} each less than ${maxGapSeconds}s after the last`,
		data: [
			{
				label: "Rapid PRs to same repo",
				value: prs,
				threshold: minPRs
			},
			{
				label: "Target repository",
				value: repo
			},
			{
				label: "Max interval between PRs (s)",
				value: maxGapSeconds,
				threshold: CONFIG.RAPID_PR_MAX_GAP_SECONDS
			}
		]
	}),
	"closed-pr-spray": ({ closed, minClosed, repos, spanDays, spanMinutes, spikeDays, perDay }) => {
		const span = formatShortSpan(spanDays, spanMinutes);
		return {
			label: "Closed PRs across many repositories",
			detail: `${closed} PRs were closed across ${repos} repositories in ${span}${describeSpikeDays(spikeDays)}.`,
			data: [
				{
					label: "Closed PRs",
					value: closed,
					threshold: minClosed
				},
				{
					label: "Distinct repos",
					value: repos,
					threshold: CONFIG.CLOSED_PR_REPO_SPREAD
				},
				{
					label: "Time span",
					value: span
				},
				{
					label: "Density (PRs/day)",
					value: oneDecimal(perDay)
				}
			]
		};
	},
	"closed-pr-burst": ({ closed, minClosed, repos, spanMinutes }) => ({
		label: "Many PRs closed at once",
		detail: `${closed} PRs closed across ${repos} repos in ${spanMinutes}m`,
		data: [
			{
				label: "Closed PRs",
				value: closed,
				threshold: minClosed
			},
			{
				label: "Distinct repos",
				value: repos
			},
			{
				label: "Time span (min)",
				value: spanMinutes,
				threshold: CONFIG.CLOSED_PR_TIME_WINDOW_MINUTES
			}
		]
	}),
	"self-closed-spray": ({ closed, minClosed, repos, owners, maxMinutesOpen }) => ({
		label: "PRs opened and quickly closed across many projects",
		detail: `${closed} PRs across ${repos} repositories were closed by the account itself within ${maxMinutesOpen} minutes of opening them.`,
		data: [
			{
				label: "Quickly self-closed PRs",
				value: closed,
				threshold: minClosed
			},
			{
				label: "Distinct repos",
				value: repos
			},
			{
				label: "Distinct owners",
				value: owners,
				threshold: CONFIG.SELF_CLOSED_OWNER_SPREAD
			},
			{
				label: "Max time from open to close (min)",
				value: maxMinutesOpen,
				threshold: CONFIG.SELF_CLOSED_MAX_MINUTES
			}
		]
	}),
	"fork-extreme": ({ forks, totalForks }) => ({
		label: "Very many forks in one day",
		detail: `${forks} repositories forked within 24 hours`,
		data: [{
			label: "Forks in 24h window",
			value: forks,
			threshold: CONFIG.FORKS_SURGE_EXTREME_HIGH
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-severe": ({ forks, totalForks }) => ({
		label: "Many forks in one day",
		detail: `${forks} repositories forked within 24 hours`,
		data: [{
			label: "Forks in 24h window",
			value: forks,
			threshold: CONFIG.FORKS_SURGE_SEVERE
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-spike": ({ forks, totalForks }) => ({
		label: "Fork spike",
		detail: `${forks} forks within 24 hours`,
		data: [{
			label: "Forks in 24h window",
			value: forks,
			threshold: CONFIG.FORKS_EXTREME
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-multiple": ({ forks, totalForks }) => ({
		label: "Multiple forks",
		detail: `${forks} repositories forked in a single 24-hour window`,
		data: [{
			label: "Forks in 24h window",
			value: forks,
			threshold: CONFIG.FORKS_HIGH
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-surge-48h": ({ forks, totalForks }) => ({
		label: "Many forks in 2 days",
		detail: `${forks} repositories forked within 2 days`,
		data: [{
			label: "Forks in 48h window",
			value: forks,
			threshold: CONFIG.FORKS_SURGE_48H
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-surge-72h": ({ forks, totalForks }) => ({
		label: "Many forks in 3 days",
		detail: `${forks} repositories forked within 3 days`,
		data: [{
			label: "Forks in 72h window",
			value: forks,
			threshold: CONFIG.FORKS_SURGE_72H
		}, {
			label: "Total forks observed",
			value: totalForks
		}]
	}),
	"fork-rate": ({ perDay, spanDays, totalForks }) => ({
		label: "High daily fork rate",
		detail: `Average of ${perDay.toFixed(1)} forks per day over ${spanDays} days (${totalForks} total)`,
		data: [
			{
				label: "Forks per day",
				value: oneDecimal(perDay),
				threshold: CONFIG.FORKS_PER_DAY_HIGH
			},
			{
				label: "Activity span (days)",
				value: spanDays
			},
			{
				label: "Total forks",
				value: totalForks
			}
		]
	}),
	"fork-streak": ({ streakDays, activeDays, totalForks }) => ({
		label: "Forks many days in a row",
		detail: `Forked repos on ${activeDays} days (${streakDays} in a row), ${totalForks} forks in total`,
		data: [
			{
				label: "Consecutive fork days",
				value: streakDays,
				threshold: CONFIG.CONSECUTIVE_FORK_DAYS
			},
			{
				label: "Total active days",
				value: activeDays
			},
			{
				label: "Total forks",
				value: totalForks
			}
		]
	}),
	"fork-scatter": ({ repos, totalForks, spanDays, reposPerWeek, busiestWeekRepos }) => {
		return {
			label: "Forks of many different repos",
			detail: `Forks spread across ${repos} different repositories${spanDays > 0 ? ` over ${spanDays} days` : " in less than a day"}, about ${reposPerWeek} per week, ${busiestWeekRepos} in the busiest week`,
			data: [
				{
					label: "Distinct repos forked",
					value: repos,
					threshold: CONFIG.FORK_REPO_DIVERSITY_HIGH
				},
				{
					label: "Repos per week",
					value: reposPerWeek
				},
				{
					label: "Repos in the busiest week",
					value: busiestWeekRepos
				},
				{
					label: "Total forks",
					value: totalForks
				},
				{
					label: "Activity span (days)",
					value: spanDays
				}
			]
		};
	},
	"fork-chain": ({ forks, branches, prs }) => {
		const steps = forks + branches + prs;
		return {
			label: "Fork, branch, PR chain",
			detail: `${steps} steps in the same order every time: ${forks} forks, then ${branches} branches, then ${prs} pull requests`,
			data: [
				{
					label: "Fork events",
					value: forks
				},
				{
					label: "Branch creates in forked repos",
					value: branches
				},
				{
					label: "PRs from forked repos",
					value: prs
				},
				{
					label: "Total steps",
					value: steps
				}
			]
		};
	},
	"young-pr-volume-extreme": ({ prs, spanDays, perDay }) => ({
		label: "Very high PR volume",
		detail: `${prs} PRs in ${plural(spanDays, "day")}`,
		data: [
			{
				label: "PRs opened",
				value: prs
			},
			{
				label: "Over (days)",
				value: spanDays
			},
			{
				label: "PRs per day",
				value: oneDecimal(perDay),
				threshold: CONFIG.YOUNG_PRS_PER_DAY_EXTREME
			}
		]
	}),
	"young-pr-volume-high": ({ prs, spanDays, perDay }) => ({
		label: "High PR volume",
		detail: `${prs} PRs in ${plural(spanDays, "day")}`,
		data: [
			{
				label: "PRs opened",
				value: prs
			},
			{
				label: "Over (days)",
				value: spanDays
			},
			{
				label: "PRs per day",
				value: oneDecimal(perDay),
				threshold: CONFIG.YOUNG_PRS_PER_DAY_HIGH
			}
		]
	}),
	"external-pr-day": ({ prs }) => ({
		label: "High PR volume in a 24-hour window",
		detail: `${prs} PRs to other repos within a single 24-hour window`,
		data: [{
			label: "PRs in densest 24h window",
			value: prs,
			threshold: CONFIG.PRS_TODAY_EXTREME
		}]
	}),
	"external-pr-week": ({ prs }) => ({
		label: "High PR volume in a 7-day window",
		detail: `${prs} PRs to other repos within a single 7-day window`,
		data: [{
			label: "PRs in densest 7-day window",
			value: prs,
			threshold: CONFIG.PRS_WEEK_HIGH
		}]
	}),
	"pr-volume-day": (facts) => ({
		label: "Very high PR volume (daily)",
		...describePRVolume(facts, DAY_WINDOW, CONFIG.PRS_DAY_EXTREME)
	}),
	"pr-volume-week-extreme": (facts) => ({
		label: "Very high PR volume (weekly)",
		...describePRVolume(facts, WEEK_WINDOW, CONFIG.PRS_WEEK_EXTREME)
	}),
	"pr-volume-week-high": (facts) => ({
		label: "High PR volume (weekly)",
		...describePRVolume(facts, WEEK_WINDOW, CONFIG.PRS_WEEK_VERY_HIGH)
	}),
	"pr-distributed": ({ prs, repos, perWeek, busiest30Days }) => {
		return {
			label: "PRs spread over many repos",
			detail: `${prs} PRs spread across ${repos} different repositories${perWeek > 0 ? ` (${perWeek.toFixed(1)} PRs/week)` : ""}`,
			data: [
				{
					label: "Total PRs",
					value: prs,
					threshold: CONFIG.PRS_SPAM_VOLUME
				},
				{
					label: "Distinct repos targeted",
					value: repos,
					threshold: CONFIG.REPOS_SPAM_SPREAD
				},
				{
					label: "PRs per week",
					value: oneDecimal(perWeek)
				},
				{
					label: "PRs in densest 30-day window",
					value: busiest30Days
				}
			]
		};
	},
	"pr-repos-day": ({ repos, prs }) => ({
		label: "PRs to many projects in one day",
		detail: `Opened PRs in ${repos} different repos within 24 hours`,
		data: [{
			label: "Repos with a PR in densest 24h window",
			value: repos,
			threshold: CONFIG.PR_REPOS_DAY_HIGH
		}, {
			label: "PRs in that window",
			value: prs
		}]
	}),
	"repo-spread-extreme": ({ repos, externalEvents }) => ({
		label: "Active in very many repos",
		detail: `Activity spread across ${repos} external repositories`,
		data: [{
			label: "Distinct external repos",
			value: repos,
			threshold: CONFIG.REPO_SPREAD_EXTREME
		}, {
			label: "External events",
			value: externalEvents
		}]
	}),
	"repo-spread-high": ({ repos, externalEvents }) => ({
		label: "Active in many repos",
		detail: `Activity spread across ${repos} external repositories`,
		data: [{
			label: "Distinct external repos",
			value: repos,
			threshold: CONFIG.REPO_SPREAD_HIGH
		}, {
			label: "External events",
			value: externalEvents
		}]
	}),
	"external-contributor": ({ externalPRs, ownRepos }) => {
		return {
			label: "Mostly PRs to other people's repos",
			detail: `${externalPRs} PRs to other repos, ${ownRepos === 0 ? "none of their own" : `but only ${ownRepos} of their own`}`,
			data: [{
				label: "PRs to external repos",
				value: externalPRs,
				threshold: CONFIG.EXTERNAL_PRS_MIN
			}, {
				label: "Own repos",
				value: ownRepos,
				threshold: CONFIG.PERSONAL_REPOS_LOW
			}]
		};
	},
	"mostly-external": ({ ratio, externalEvents, totalEvents, ownRepos }) => ({
		label: "Mostly external activity",
		detail: `${percent(ratio)} of activity on other people's repos`,
		data: [
			{
				label: "External activity ratio",
				value: percent(ratio),
				threshold: percent(CONFIG.FOREIGN_RATIO_HIGH)
			},
			{
				label: "External events",
				value: externalEvents
			},
			{
				label: "Total events",
				value: totalEvents
			},
			{
				label: "Own repos",
				value: ownRepos
			}
		]
	}),
	"limited-engagement": ({ externalPRs }) => ({
		label: "Only PRs, no other activity",
		detail: "Pushes code to other people's repos, but never opens an issue, comments, reviews, or stars anything",
		data: [{
			label: "External PRs",
			value: externalPRs,
			threshold: CONFIG.LIMITED_ENGAGEMENT_MIN_PRS
		}, {
			label: "Has engagement events",
			value: false
		}]
	}),
	"bounty-prs-high": (facts) => ({
		label: "Most PRs go to bounty repos",
		...describeBountyPRs(facts)
	}),
	"bounty-prs-low": (facts) => ({
		label: "PRs to bounty repos",
		...describeBountyPRs(facts)
	}),
	"bounty-labels": ({ issues, repos }) => ({
		label: "Issues with bounty labels",
		detail: `${issues} issues labeled with bounty amounts across ${plural(repos, "known bounty repo")}`,
		data: [{
			label: "Bounty-labeled issues",
			value: issues,
			threshold: CONFIG.BOUNTY_LABEL_MIN
		}, {
			label: "Repos involved",
			value: repos
		}]
	}),
	"ai-branch-prefix": ({ aiBranches, branches, prefixes }) => ({
		label: "AI agent branches",
		detail: `${aiBranches}/${branches} branches use AI agent tool prefixes (${prefixes.join(", ")})`,
		data: [
			{
				label: "AI-prefixed branches",
				value: aiBranches,
				threshold: CONFIG.AI_BRANCH_MIN
			},
			{
				label: "Total branches",
				value: branches
			},
			{
				label: "Detected prefixes",
				value: prefixes.join(", ")
			}
		]
	}),
	"ai-agent-app": ({ posts, allPosts, apps }) => {
		const agents = apps.map(agentName);
		const share = percent(posts / allPosts);
		return {
			label: "Posts through an AI agent",
			detail: `${wordList(agents)} posted ${posts} of the account's ${allPosts} comments and issues (${share})`,
			data: [
				{
					label: "Posted by an AI agent",
					value: posts,
					threshold: CONFIG.AI_AGENT_APP_MIN_POSTS
				},
				{
					label: "All comments and issues",
					value: allPosts
				},
				{
					label: "Share posted by an AI agent",
					value: share
				},
				{
					label: "AI agents",
					value: agents.join(", ")
				}
			]
		};
	},
	"ai-branch-volume": ({ busiestDay, aiBranches }) => ({
		label: "Heavy AI agent use (branches)",
		detail: `${busiestDay} AI agent branches within 24 hours`,
		data: [{
			label: "AI agent branches in densest 24h window",
			value: busiestDay,
			threshold: CONFIG.AI_BRANCHES_DAY_LIGHT
		}, {
			label: "All AI agent branches",
			value: aiBranches
		}]
	}),
	"ai-post-volume": ({ busiestDay, aiPosts }) => ({
		label: "Heavy AI agent use (posts)",
		detail: `${busiestDay} AI agent posts within 24 hours`,
		data: [{
			label: "AI agent posts in densest 24h window",
			value: busiestDay,
			threshold: CONFIG.AI_POSTS_DAY_LIGHT
		}, {
			label: "All AI agent posts",
			value: aiPosts
		}]
	})
};
const DAY_WINDOW = {
	sentence: "24-hour",
	metric: "24h"
};
const WEEK_WINDOW = {
	sentence: "7-day",
	metric: "7-day"
};
/** Says how many of the PRs went to repos the account can push to, if any. */
function describePushAccess(pushAccessPRs) {
	if (pushAccessPRs === 0) return "";
	return `, ${pushAccessPRs} of them to repos it can push to`;
}
/** The sentence and metrics shared by the PR volume flags. */
function describePRVolume({ prs, pushAccessPRs }, window, threshold) {
	return {
		detail: `${prs} PRs within a single ${window.sentence} window${describePushAccess(pushAccessPRs)}`,
		data: [{
			label: `PRs in densest ${window.metric} window`,
			value: prs,
			threshold
		}, {
			label: "To repos with push access",
			value: pushAccessPRs
		}]
	};
}
/** The sentence and metrics shared by both bounty PR flags. */
function describeBountyPRs({ bountyPRs, openedPRs, ratio, merged, closed }) {
	return {
		detail: `${`${bountyPRs} of ${openedPRs} opened PRs (${percent(ratio)}) target known bounty program repositories`}${merged + closed > 0 ? `; ${merged} merged, ${closed} closed without merge` : ""}`,
		data: [
			{
				label: "PRs to bounty repos",
				value: bountyPRs
			},
			{
				label: "Total PRs opened",
				value: openedPRs
			},
			{
				label: "Bounty PR ratio",
				value: percent(ratio)
			},
			{
				label: "Merged",
				value: merged
			},
			{
				label: "Closed without merge",
				value: closed
			}
		]
	};
}
function getClassificationDetails(classification) {
	if (!classification) return {
		label: "Analysis unavailable",
		description: "Classification is not available for this account."
	};
	if (classification === "insufficient-data") return {
		label: "Insufficient data",
		description: "Not enough activity yet to make a reliable assessment."
	};
	if (classification === "organic") return {
		label: "Organic activity",
		description: "No automation signals detected in the analyzed events."
	};
	if (classification === "mixed") return {
		label: "Mixed activity",
		description: "Activity patterns show a mix of organic and automated signals."
	};
	return {
		label: "Automation signals",
		description: "Activity patterns show signs of automation."
	};
}
function describeFlag(flag) {
	const build = FLAG_TEXT[flag.id];
	return build(flag.facts);
}
/** Add a label, a sentence and a list of metrics to one flag. */
function toReportFlag(flag) {
	return {
		...flag,
		...describeFlag(flag)
	};
}
/**
* Score an account like `classify`, and also return every flag with its text,
* the evidence groups, the event window and the timezone estimate.
*
* @example
* import { report } from "@unveil/identity/report";
*
* const { score, flags } = report(fromGitHub({ user, events }));
* flags[0].label; // "Fork spike"
*/
function report(input, options = {}) {
	const analysis = analyze(input, options);
	return {
		...analysis,
		flags: analysis.flags.map(toReportFlag)
	};
}
//#endregion
//#region src/detect-agent.ts
const jsonMode = process.argv.includes("--json");
const log = jsonMode ? console.error : console.log;
const { GITHUB_TOKEN, PR_AUTHOR } = process.env;
if (!GITHUB_TOKEN || !PR_AUTHOR) throw new Error(`Missing input.\nRequired environment variables: GITHUB_TOKEN, PR_AUTHOR\n`);
const headers = {
	Accept: "application/vnd.github+json",
	Authorization: `Bearer ${GITHUB_TOKEN}`,
	"X-GitHub-Api-Version": "2022-11-28"
};
const userRes = await fetch(`https://api.github.com/users/${PR_AUTHOR}`, { headers });
if (!userRes.ok) throw new Error(`Failed to fetch user ${PR_AUTHOR}: ${userRes.status}`);
const user = await userRes.json();
const events = [];
for (let page = 1; page <= 3; page++) {
	const eventsRes = await fetch(`https://api.github.com/users/${PR_AUTHOR}/events/public?per_page=100&page=${page}`, { headers });
	if (!eventsRes.ok) break;
	const pageEvents = await eventsRes.json();
	events.push(...pageEvents);
	if (pageEvents.length < 100) break;
}
const { classification, score, flags } = report(fromGitHub({
	user,
	events
}));
let verifiedAutomationList = [];
try {
	const response = await fetch(`https://api.github.com/repos/matteogabriele/agentscan/contents/data/verified-automations-list.json`, { headers });
	if (!response.ok) throw new Error(`Failed to fetch verified automations list: ${response.status}`);
	const data = await response.json();
	if ("content" in data) {
		const content = Buffer.from(data.content, "base64").toString("utf-8");
		verifiedAutomationList = JSON.parse(content);
	}
} catch (error) {
	log("Could not fetch verified automations list");
}
const details = !!verifiedAutomationList.find((account) => account.username === PR_AUTHOR) ? {
	label: "Flagged by community",
	description: "This account has been flagged as potentially automated by the community."
} : getClassificationDetails(classification);
const flagsTable = flags.map((f) => `| ${f.label} | ${f.points > 0 ? "+" : ""}${f.points} | ${f.detail} |`).join("\n");
const comment = `### ${details.label}

[@${PR_AUTHOR}](https://github.com/${PR_AUTHOR}) ${details.description}

**Classification:** \`${classification}\` (score: ${score})

| Signal | Points | Detail |
|--------|--------|--------|
${flagsTable}

<sub>Analyzed ${events.length} public events via <a href="https://www.npmx.dev/package/@unveil/identity">@unveil/identity</a></sub>`;
log(`Classification: ${classification} (score: ${score})`);
for (const flag of flags) log(`  [${flag.points > 0 ? "+" : ""}${flag.points}] ${flag.label}: ${flag.detail}`);
const isAgent = classification === "automation";
if (jsonMode) console.log(JSON.stringify({
	classification,
	score,
	isAgent,
	comment
}));
else {
	setOutput("CLASSIFICATION", classification);
	setOutput("SCORE", String(score));
	setOutput("IS_AGENT", isAgent ? "true" : "false");
	setOutput("COMMENT", comment);
}
//#endregion
export {};

//# sourceMappingURL=detect-agent.mjs.map