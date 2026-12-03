/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
import { describe, expect, it } from 'vitest';
import {
    CLIENT_UPDATE_AVAILABLE,
    CLIENT_UPDATE_REQUIRED_ERROR,
    getClientUpdateRequired,
    type IClientUpdateTexts,
    type IClientVersionInfo,
} from '../clientVersion';
import {
    CLIENT_TYPE_MOBILE,
    ENDPOINTS,
    HEADER_CLIENT_TYPE,
    HEADER_CLIENT_UPDATE,
    HEADER_CLIENT_VERSION,
} from '../endpoints';

const completeTexts: IClientUpdateTexts = {
    update_required_title: 'Update required',
    update_required_text: 'Please update the app to continue.',
    update_required_checking: 'Checking for an update…',
    update_required_store_button: 'Open store',
    update_required_try_again_button: 'Try again',
    update_available_title: 'Update available',
    update_available_text: 'A new version of the app is available.',
    update_available_store_button: 'Open store',
    update_available_dismiss_button: 'Dismiss for this session',
};

const completeInfo: IClientVersionInfo = {
    minimum_version: '0.2.0',
    recommended_version: '0.2.0',
    texts: completeTexts,
};

const updateRequired = (data: unknown, error: unknown = CLIENT_UPDATE_REQUIRED_ERROR) => ({
    response: { status: 426, data: { error, data } },
});

describe('mobile version check exports (F1-P1-A1)', () => {
    it('exposes the request and reply header names and update constants', () => {
        expect(HEADER_CLIENT_VERSION).toBe('X-Client-Version');
        expect(HEADER_CLIENT_UPDATE).toBe('X-Client-Update');
        expect(CLIENT_UPDATE_AVAILABLE).toBe('available');
        expect(CLIENT_UPDATE_REQUIRED_ERROR).toBe('client_update_required');
        // Existing companion still exported from the same surface.
        expect(HEADER_CLIENT_TYPE).toBe('X-Client-Type');
        expect(CLIENT_TYPE_MOBILE).toBe('mobile');
    });

    it('exposes ENDPOINTS.CLIENT_VERSION and the nested IClientVersionInfo shape', () => {
        expect(ENDPOINTS.CLIENT_VERSION).toBe('/cms-api/v1/client-version');
        const infoKeys = Object.keys(completeInfo).sort();
        expect(infoKeys).toEqual(['minimum_version', 'recommended_version', 'texts'].sort());
        const textKeys = Object.keys(completeTexts).sort();
        expect(textKeys).toEqual([
            'update_available_dismiss_button',
            'update_available_store_button',
            'update_available_text',
            'update_available_title',
            'update_required_checking',
            'update_required_store_button',
            'update_required_text',
            'update_required_title',
            'update_required_try_again_button',
        ]);
    });
});

describe('getClientUpdateRequired (F1-P1-A2)', () => {
    it('returns the data for a 426 client_update_required with a complete body', () => {
        expect(getClientUpdateRequired(updateRequired(completeInfo))).toEqual(completeInfo);
    });

    it('returns null for another status', () => {
        expect(
            getClientUpdateRequired({
                response: {
                    status: 403,
                    data: { error: CLIENT_UPDATE_REQUIRED_ERROR, data: completeInfo },
                },
            }),
        ).toBeNull();
    });

    it('returns null for another error code', () => {
        expect(getClientUpdateRequired(updateRequired(completeInfo, 'page_locked'))).toBeNull();
    });

    it('returns null when texts is missing, not an object, or incomplete', () => {
        expect(getClientUpdateRequired(updateRequired(null))).toBeNull();
        expect(getClientUpdateRequired(updateRequired(undefined))).toBeNull();
        expect(
            getClientUpdateRequired(
                updateRequired({
                    minimum_version: '0.2.0',
                    recommended_version: '0.2.0',
                }),
            ),
        ).toBeNull();
        expect(
            getClientUpdateRequired(
                updateRequired({
                    minimum_version: '0.2.0',
                    recommended_version: '0.2.0',
                    texts: null,
                }),
            ),
        ).toBeNull();
        expect(
            getClientUpdateRequired(
                updateRequired({
                    minimum_version: '0.2.0',
                    recommended_version: '0.2.0',
                    texts: 'not-an-object',
                }),
            ),
        ).toBeNull();
        expect(
            getClientUpdateRequired(
                updateRequired({
                    minimum_version: '0.2.0',
                    recommended_version: '0.2.0',
                    texts: {
                        ...completeTexts,
                        update_required_title: undefined,
                    },
                }),
            ),
        ).toBeNull();
        expect(
            getClientUpdateRequired(
                updateRequired({
                    minimum_version: '0.2.0',
                    recommended_version: '0.2.0',
                    texts: {
                        ...completeTexts,
                        update_available_dismiss_button: 1,
                    },
                }),
            ),
        ).toBeNull();
    });

    it('returns null for a non-object error', () => {
        expect(getClientUpdateRequired(undefined)).toBeNull();
        expect(getClientUpdateRequired(null)).toBeNull();
        expect(getClientUpdateRequired(new Error('Network Error'))).toBeNull();
        expect(getClientUpdateRequired('client_update_required')).toBeNull();
    });
});
