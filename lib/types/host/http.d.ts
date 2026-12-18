/**
 * Shared JSON body/response helpers for the host route families: a bounded
 * body reader, a JSON object narrow, and JSON/text writers/ETag.
 *
 * This file is maintained locally in dsh-usage-plus (the historical
 * scripts/sync-shared.mjs shared-source generator is not part of this repo).
 * @module dsh-usage-plus/host/http
 */
import type { IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';
/**
 * Lenient bounded body reader: parse a request body as JSON, or null on an
 * empty body, invalid JSON, or a body past maxBytes (default 64 KiB).
 * Overflow destroys the request instead of draining the remainder (no drain
 * call, matching the current repo-wide behavior); callers must not keep
 * reading the request afterwards. With objectOnly, non-JSON-object payloads
 * also yield null.
 */
export declare function readJsonBody(req: IncomingMessage, opts?: {
    maxBytes?: number;
    objectOnly?: boolean;
}): Promise<unknown | null>;
/** Narrow a value to a JSON object, or undefined when it is not one. */
export declare function asJsonObject(value: unknown): Record<string, unknown> | undefined;
/**
 * Write one JSON response. Default headers are the family defaults
 * (content-type and referrer-policy); caller headers are appended or
 * override them.
 */
export declare function writeJson(res: ServerResponse, status: number, body: unknown, headers?: OutgoingHttpHeaders): void;
/**
 * Write one text response (CSV and other non-JSON bodies) with the family
 * defaults; caller headers are appended or override them.
 */
export declare function writeText(res: ServerResponse, status: number, body: string, headers?: OutgoingHttpHeaders): void;
/**
 * A strong ETag for one JSON document: SHA-1 over the document with its
 * volatile fields normalized away, quoted for HTTP. Normalized today:
 * - top-level `updatedAt` (assembly instant);
 * - `health.probes.lastAttemptAt` / `lastSuccessAt` (probe-cycle instants that
 *   move even when the probed facts — and therefore the revision — did not).
 * Everything else in `health` (bytes, active days, backfill state, failing
 * providers) is data, so a change there still changes the ETag. Documents that
 * differ only in the volatile instants share an ETag, so a polling client
 * revalidates with `If-None-Match` instead of re-downloading.
 */
export declare function jsonEtag(document: unknown): string;
//# sourceMappingURL=http.d.ts.map