/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
import type { IBaseApiResponse } from './envelope';

/**
 * Where a job comes from in its action (C5 / C17). Keys identify; indexes are
 * for display. A blinded caller of a randomized action gets `block` and
 * `block_key` as null (C10).
 */
export interface IScheduledJobPosition {
    block_key: string | null;
    job_key: string | null;
    reminder_key: string | null;
    block: number | null;
    job: number | null;
    reminder: number | null;
    iteration: number | null;
}

export interface IScheduledJobSchedule {
    timezone: string;
    timezone_source?: string | null;
    local_datetime?: string | null;
    is_wall_clock: boolean;
}

/**
 * What a job says about where it came from (C5, C10, C17, C18, C20). The server fills these from the journal and
 * hides the arm and the block of a randomized action from a caller who may not see arms (`arm` null, `arm_hidden`
 * true, `position.block*` null).
 */
export interface IScheduledJobOrigin {
    /** The version of the action that planned the job, `action:<id>@v<n>`. */
    action_ref?: string | null;
    /** The version of the record that triggered it, `record:<id>@v<n>`; null without a record or after an erase. */
    record_ref?: string | null;
    position?: IScheduledJobPosition | null;
    /** The block keys of the participant's arm in a randomized action; null for a blinded caller. */
    arm?: string[] | null;
    arm_hidden?: boolean;
    /** 1 for the first delivery attempt; grows with every "Send again" (C18). */
    attempt?: number;
    /** Why the job ended `skipped`, `failed` or `deleted` (for example `condition_false`, `stopped`). */
    reason?: string | null;
    /** The trigger-log row of the trigger that planned it. */
    trigger_log_id?: number | null;
    /** The participant the job is about when it is sent to someone else. */
    subject_user_id?: number | null;
    /** Set when the content was removed (erasure); the job cannot be sent again (C20). */
    redacted_at?: string | null;
}

/**
 * One row of the scheduled-jobs list (C5, C18, C20). Status codes include
 * `delivery_unknown` and `skipped`.
 */
export interface IScheduledJobListItem extends IScheduledJobOrigin {
    id: number;
    id_users: number | null;
    user_email: string | null;
    action_name: string | null;
    data_table_name: string | null;
    data_row: number | null;
    record_ref: string | null;
    job_types: string;
    status: string;
    status_code: string | null;
    recipient_email: string | null;
    recipient_user_id: number | null;
    recipient_is_external: boolean;
    delivery_policy: string | null;
    description: string;
    user_timezone: string;
    date_scheduled: string | null;
    date_created: string;
    date_to_be_executed: string | null;
    date_executed: string | null;
    email_subject?: string | null;
    schedule?: IScheduledJobSchedule;
    config: Record<string, unknown> | string | null;
}

export interface IScheduledJobLookupRef {
    id: number;
    value: string;
    code?: string | null;
}

export interface IScheduledJobRecipient {
    id?: number | null;
    channel: string;
    recipient_type: string;
    recipient_email?: string | null;
    id_users?: number | null;
    delivery_policy: string;
    resolved_from?: string | null;
}

/**
 * Detail of one scheduled job (C5, C18, C20).
 */
export interface IScheduledJobDetail extends IScheduledJobOrigin {
    id: number;
    status: IScheduledJobLookupRef;
    job_type: IScheduledJobLookupRef;
    recipients?: IScheduledJobRecipient[];
    description: string;
    date_create: string;
    date_to_be_executed?: string;
    date_executed?: string | null;
    user_timezone?: string | null;
    schedule?: IScheduledJobSchedule;
    config?: string | null;
    users: Array<{ id: number; name: string; email: string }>;
    tasks: Array<{ id: number; name: string; description?: string }>;
    transactions: Array<{
        transaction_id: number;
        transaction_time: string;
        transaction_type: string;
        transaction_verbal_log: string;
        user?: string;
    }>;
}

export type IScheduledJobDetailResponse = IBaseApiResponse<IScheduledJobDetail>;

/**
 * Resolve an unknown delivery (C18). `resend` on a redacted job answers
 * `409 job_redacted`.
 */
export interface IResolveDeliveryRequest {
    outcome: 'sent' | 'resend';
    note: string;
}

export interface IDeliveryResolvedData {
    id: number;
    status: {
        id: number;
        value: string;
        code: 'done' | 'queued';
    };
    reason: 'delivery_confirmed' | 'resend';
    attempt: number;
    redacted_at?: string | null;
    transactions: Array<{
        transaction_id: number;
        transaction_type: string;
        transaction_verbal_log: string;
    }>;
}

export type IDeliveryResolvedResponse = IBaseApiResponse<IDeliveryResolvedData>;
