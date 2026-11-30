const STORAGE_KEY = 'wood-resin-pending-design';

export interface PendingGuestDesign {
    designId: number;
    guestAccessToken: string;
}

export function savePendingGuestDesign(
    designId: number,
    guestAccessToken: string,
): void {
    const pendingDesign: PendingGuestDesign = {
        designId,
        guestAccessToken,
    };

    sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(pendingDesign),
    );
}

export function getPendingGuestDesign(): PendingGuestDesign | null {
    const stored = sessionStorage.getItem(STORAGE_KEY);

    if (!stored) {
        return null;
    }

    try {
        const pendingDesign: PendingGuestDesign = JSON.parse(stored);

        if (
            !Number.isInteger(pendingDesign.designId) ||
            pendingDesign.designId <= 0 ||
            typeof pendingDesign.guestAccessToken !== 'string' ||
            !pendingDesign.guestAccessToken
        ) {
            return null;
        }

        return pendingDesign;
    } catch {
        return null;
    }
}

export function clearPendingGuestDesign(): void {
    sessionStorage.removeItem(STORAGE_KEY);
}