/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
import type { IBaseApiResponse } from './envelope';

/**
 * Action trigger codes (contract C5). Record triggers need `id_data_tables`;
 * the others use `trigger_config`.
 */
export type TActionTrigger =
    | 'started'
    | 'updated'
    | 'finished'
    | 'deleted'
    | 'group_joined'
    | 'group_left'
    | 'user_registered'
    | 'user_inactive'
    | 'time';

export type TActionRandomizationMode = 'sticky' | 'per_trigger';

export type TActionQueuedJobsDecision = 'keep' | 'cancel' | 'apply_text';

export type TActionOverdueDecision = 'send' | 'skip';

export interface IActionTriggerTypeRef {
    id: number;
    type_code: string;
    lookup_code?: string | null;
    lookup_value?: string | null;
}

export interface IActionDataTableRef {
    id: number;
    name: string;
    displayName?: string | null;
}

export interface IActionTriggerConfig {
    group_ids?: number[];
    inactive_days?: number;
    time?: {
        at: string;
        days_of_week?: Array<
            'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
        >;
    };
}

/**
 * One action as returned by the admin API (list and detail). Detail of a
 * randomized action may also carry `randomization_summary` and `random_seed`
 * for callers who hold `admin.action.arms.read` (C9 / C10).
 */
export interface IAction {
    id: number;
    name: string;
    action_trigger_type?: IActionTriggerTypeRef | null;
    trigger?: TActionTrigger | string | null;
    trigger_config?: IActionTriggerConfig | null;
    config?: Record<string, unknown> | null;
    id_data_tables?: number | null;
    paused_at?: string | null;
    deleted_at?: string | null;
    version?: number;
    can_update?: boolean;
    can_delete?: boolean;
    randomized?: boolean;
    randomization_summary?: string | null;
    random_seed?: string;
    data_table?: IActionDataTableRef | null;
    translations?: {
        created: unknown[];
        updated: unknown[];
    } | null;
}

export type IActionResponse = IBaseApiResponse<IAction>;

/** Paging of the actions list (`actions.json`). */
export interface IActionsPagination {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

/** `GET /admin/actions` (`actions.json`): one page of actions with its paging. */
export interface IActionsList {
    actions: IAction[];
    pagination: IActionsPagination;
}

export type IActionsListResponse = IBaseApiResponse<IActionsList>;

/** Body of `PUT /admin/actions/{id}` (C5, C17). */
export interface IUpdateActionRequest {
    name?: string;
    id_action_trigger_types?: number | null;
    id_data_tables?: number | null;
    trigger_config?: IActionTriggerConfig | null;
    config?: Record<string, unknown> | string | null;
    queued_jobs?: TActionQueuedJobsDecision;
    randomization_change?: 'confirm';
    translations?: Array<{
        translation_key: string;
        id_languages: number;
        content: string;
    }>;
}

/** Body of `POST /admin/actions/{id}/resume` (C5). */
export interface IResumeActionRequest {
    overdue?: TActionOverdueDecision;
}

/** Body of `POST /admin/actions/{id}/dry-run` (C5). */
export interface IDryRunActionRequest {
    user_id?: number;
    record_ref?: string;
}

export interface ITriggerOutcomeJob {
    index: number;
    recipient_user_id: number | null;
    job_ids: number[];
    reason?: string;
    inputs?: Record<string, unknown>;
    reminders?: Array<{
        index: number;
        reason: string;
        inputs?: Record<string, unknown>;
    }>;
    preview?: Record<string, unknown>[];
}

export interface ITriggerOutcomeBlock {
    index: number;
    picked: boolean;
    reason?: string;
    inputs?: Record<string, unknown>;
    jobs?: ITriggerOutcomeJob[];
}

/**
 * What one trigger did, or would do in a dry run (C5). A blinded caller of a
 * randomized action gets only `planned` and the action-level `reason`
 * (`blocks` empty; C10 / C19).
 */
export interface ITriggerOutcome {
    planned: boolean;
    reason?: string;
    arm?: string[] | null;
    inputs?: Record<string, unknown>;
    blocks: ITriggerOutcomeBlock[];
}

/**
 * Answer of `POST /admin/actions/{id}/dry-run` (`action_dry_run_envelope.json`, C5). `data` wraps the
 * outcome as `{ outcome }`: it is not the outcome itself. Nothing was written.
 */
export type IActionDryRunResponse = IBaseApiResponse<{ outcome: ITriggerOutcome }>;

/** 409 `queued_jobs_decision_required` payload. */
export interface IQueuedJobsDecisionRequiredData {
    queued_count: number;
    apply_text_possible: boolean;
}

/** 409 `overdue_decision_required` payload. */
export interface IOverdueDecisionRequiredData {
    overdue_count: number;
}

/** 409 `randomization_locked` payload (C17). */
export interface IRandomizationLockedData {
    assigned_count: number;
}
