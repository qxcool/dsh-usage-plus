/**
 * Custom-plan editor: a form for the common fields and a raw JSON view for
 * everything else. Both views write the same persisted JSON string, so a user
 * can start in the form and drop into JSON (or the reverse) at any time.
 * @module dsh-usage-plus/client/CustomPlanEditor
 */
import { type ReactNode } from 'react';
/**
 * One-click prefill derived from the session's current model route: the
 * custom-plan row starts from the route's id, display name, base URL, hostname
 * and credential env-var name, so the user only completes the endpoint path.
 */
export interface CustomPlanPrefill {
    /** Route id (defaults the entry `id`). */
    id: string;
    /** Route display name (defaults the entry `name`). */
    name: string;
    /** The route's configured base URL (the user appends the endpoint path). */
    url: string;
    /** Hostname of the base URL (defaults `allowedHosts`). */
    allowedHosts: string;
    /** The route's `apiKeyEnv` name (defaults `tokenEnv`); may be empty. */
    tokenEnv: string;
}
/**
 * Custom-plan setting editor. `value` is the JSON text stored in the config;
 * every form edit rewrites it, so no separate persistence path exists.
 */
export declare function CustomPlanEditor(props: {
    value: string;
    disabled: boolean;
    onChange: (next: string) => void;
    /** Current-model derived starter values; the button renders only when set. */
    prefill?: CustomPlanPrefill;
}): ReactNode;
//# sourceMappingURL=CustomPlanEditor.d.ts.map