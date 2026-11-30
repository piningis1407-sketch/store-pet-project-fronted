export type WoodType =
    | 'OAK'
    | 'WALNUT'
    | 'ASH'
    | 'BIRCH'
    | 'KARAGACH';

export type DesignShape =
    | 'ROUND'
    | 'RECTANGULAR'
    | 'OVAL'
    | 'SQUARE'
    | 'IRREGULAR';

export type EpoxyColor =
    | 'TRANSPARENT'
    | 'BLUE'
    | 'GREEN'
    | 'BLACK'
    | 'AMBER'
    | 'RED';

export type DesignBackground =
    | 'INTERIOR'
    | 'LIVING_ROOM'
    | 'KITCHEN'
    | 'TERRACE'
    | 'NATURE'
    | 'WORKSHOP'
    | 'NEUTRAL';

export interface CreateCustomDesignRequest {
    categoryId: number;
    woodType: WoodType;
    shape: DesignShape;
    epoxyEnabled: boolean;
    epoxyColor?: EpoxyColor | null;
    background: DesignBackground;
    lengthCm?: number | null;
    widthCm?: number | null;
    heightCm: number;
    diameterCm?: number | null;
    comment?: string | null;
}

export type CustomDesignStatus =
    | 'GENERATED'
    | 'SUBMITTED'
    | 'APPROVED'
    | 'REJECTED'
    | 'ADDED_TO_CATALOG';

export interface CustomDesignResponse {
    id: number;
    categoryId: number;
    categoryName: string;
    woodType: WoodType;
    shape: DesignShape;
    epoxyEnabled: boolean;
    epoxyColor: EpoxyColor | null;
    background: DesignBackground;
    lengthCm: number | null;
    widthCm: number | null;
    heightCm: number | null;
    diameterCm: number | null;
    comment: string | null;
    adminComment: string | null;
    imageUrl: string | null;
    estimatedPrice: number;
    finalPrice: number | null;
    status: CustomDesignStatus;
    createdAt: string;
}

export interface CreateCustomDesignResponse {
    design: CustomDesignResponse;
    guestAccessToken: string | null;
}

export interface CustomDesignAdminResponse extends CustomDesignResponse {
    userId: number | null;
    userName: string | null;
    userEmail: string | null;
}

export interface ReviewCustomDesignRequest {
    status: CustomDesignStatus;
    finalPrice: number | null;
    adminComment: string | null;
}