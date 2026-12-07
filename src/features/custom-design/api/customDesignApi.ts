import { apiRequest,
    apiBlobRequest } from '../../../shared/api/http';
import type {
    CreateCustomDesignRequest,
    CreateCustomDesignResponse, CustomDesignAdminResponse,
    CustomDesignResponse, ReviewCustomDesignRequest,
} from '../types/customDesign';

const BASE_URL = '/api/custom-designs';

export function createCustomDesign(
    request: CreateCustomDesignRequest,
): Promise<CreateCustomDesignResponse> {
    return apiRequest<CreateCustomDesignResponse>(BASE_URL, {
        method: 'POST',
        body: JSON.stringify(request),
    });
}

export function generateCustomDesignImage(
    designId: number,
    guestAccessToken?: string | null,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/${designId}/image`,
        {
            method: 'POST',
            headers: guestAccessToken
                ? { 'X-Guest-Token': guestAccessToken }
                : undefined,
        },
    );
}

export function getGuestCustomDesign(
    designId: number,
    guestAccessToken: string,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/guest/${designId}`,
        {
            headers: {
                'X-Guest-Token': guestAccessToken,
            },
        },
    );
}

export function claimGuestCustomDesign(
    designId: number,
    guestAccessToken: string,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/${designId}/claim`,
        {
            method: 'POST',
            headers: {
                'X-Guest-Token': guestAccessToken,
            },
        },
    );
}

export function submitCustomDesign(
    designId: number,
    guestAccessToken?: string | null,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/${designId}/submit`,
        {
            method: 'POST',
            headers: guestAccessToken
                ? { 'X-Guest-Token': guestAccessToken }
                : undefined,
        },
    );
}

export function getUserCustomDesigns(): Promise<CustomDesignResponse[]> {
    return apiRequest<CustomDesignResponse[]>(BASE_URL);
}

export function getUserCustomDesign(
    designId: number,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/${designId}`,
    );
}

export function getCustomDesignImage(
    designId: number,
    guestAccessToken?: string | null,
): Promise<Blob> {
    return apiBlobRequest(
        `${BASE_URL}/${designId}/image`,
        {
            headers: guestAccessToken
                ? { 'X-Guest-Token': guestAccessToken }
                : undefined,
        },
    );
}


export function getAdminCustomDesigns(): Promise<CustomDesignAdminResponse[]> {
    return apiRequest<CustomDesignAdminResponse[]>(
        `${BASE_URL}/admin`,
    );
}

export function reviewCustomDesign(
    designId: number,
    request: ReviewCustomDesignRequest,
): Promise<CustomDesignAdminResponse> {
    return apiRequest<CustomDesignAdminResponse>(
        `${BASE_URL}/admin/${designId}/review`,
        {
            method: 'PATCH',
            body: JSON.stringify(request),
        },
    );
}

export function declineCustomDesign(
    designId: number,
): Promise<CustomDesignResponse> {
    return apiRequest<CustomDesignResponse>(
        `${BASE_URL}/${designId}/decline`,
        {
            method: 'POST',
        },
    );
}