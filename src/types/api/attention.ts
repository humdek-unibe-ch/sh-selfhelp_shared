/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
import type { IBaseApiResponse } from './envelope';

/** Needs-attention kinds (contract C13 / C18). */
export type TAttentionKind =
    | 'planning_failed'
    | 'delivery_failed'
    | 'delivery_unknown'
    | 'condition_error'
    | 'paused_overdue'
    | 'missing_record_date';

export type TAttentionResolution = 'auto' | 'handled';

/**
 * One attention item. For a randomized action a blinded caller gets an empty
 * `detail` with `detail_hidden: true` (C10 / C19).
 */
export interface IAttentionItem {
    id: number;
    kind: TAttentionKind;
    action_id: number | null;
    action_name: string | null;
    action_ref: string | null;
    record_ref: string | null;
    user_id: number | null;
    job_id: number | null;
    detail: Record<string, unknown>;
    detail_hidden: boolean;
    created_at: string;
    resolved_at: string | null;
    resolved_by_user_id: number | null;
    resolution: TAttentionResolution | null;
    note: string | null;
}

export interface IAttentionListData {
    items: IAttentionItem[];
    total: number;
    page: number;
    page_size: number;
    open_count: number;
}

export type IAttentionListResponse = IBaseApiResponse<IAttentionListData>;

export interface IResolveAttentionRequest {
    note: string;
}

export type IAttentionItemResponse = IBaseApiResponse<IAttentionItem>;
