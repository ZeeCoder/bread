// A check, not app code: nothing imports it. Node's types must stay out of the app (decision 019).
// If `tsc` calls the directive below unused, something in src/ now pulls them in.

// @ts-expect-error: `process` must not exist here
export type NoNodeTypes = typeof process;
