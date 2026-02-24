/**
 * PharmaShop Type Definitions
 */

// User types
export interface User {
    id: string;
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    role: 'user' | 'admin' | 'pharmacist';
    addresses: Address[];
    createdAt: Date;
    updatedAt: Date;
}

export interface Address {
    id: string;
    label: string;
    street: string;
    city: string;
    province: string;
    postalCode?: string;
    isDefault: boolean;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

// Product types
export interface Product {
    id: string;
    name: string;
    description: string;
    category: ProductCategory;
    price: number;
    discountPrice?: number;
    images: string[];
    inStock: boolean;
    stockQuantity: number;
    requiresPrescription: boolean;
    dosage?: string;
    manufacturer?: string;
    activeIngredients?: string[];
    warnings?: string[];
    sideEffects?: string[];
    directions?: string;
    rating?: number;
    reviewCount?: number;
    createdAt: Date;
    updatedAt: Date;
}

export type ProductCategory =
    | 'prescription'
    | 'otc'
    | 'sundries'
    | 'baby'
    | 'supplements'
    | 'skincare'
    | 'firstAid';

export interface Category {
    id: string;
    name: string;
    slug: ProductCategory;
    icon: string;
    color: string;
    description?: string;
    productCount?: number;
}

// Cart types
export interface CartItem {
    product: Product;
    quantity: number;
    prescriptionId?: string;
}

export interface Cart {
    items: CartItem[];
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
}

// Prescription types
export interface Prescription {
    id: string;
    userId: string;
    imageUrl: string;
    status: PrescriptionStatus;
    notes?: string;
    reviewedBy?: string;
    reviewedAt?: Date;
    expiresAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export type PrescriptionStatus =
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'expired';

// Order types
export interface Order {
    id: string;
    userId: string;
    items: OrderItem[];
    status: OrderStatus;
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    deliveryType: 'delivery' | 'pickup';
    deliveryAddress?: Address;
    pickupLocation?: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    prescriptionIds?: string[];
    notes?: string;
    estimatedDelivery?: Date;
    deliveredAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface OrderItem {
    productId: string;
    productName: string;
    productImage: string;
    quantity: number;
    price: number;
    subtotal: number;
}

export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'packed'
    | 'shipped'
    | 'delivered'
    | 'cancelled';

// Payment types
export type PaymentMethod =
    | 'ecocash'
    | 'onemoney'
    | 'zipit'
    | 'visa'
    | 'mastercard';

export type PaymentStatus =
    | 'pending'
    | 'processing'
    | 'completed'
    | 'failed'
    | 'refunded';

export interface Payment {
    id: string;
    orderId: string;
    method: PaymentMethod;
    amount: number;
    currency: string;
    status: PaymentStatus;
    reference?: string;
    transactionId?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface PaynowPaymentResult {
    pollUrl: string;
    status: string;
    paynowReference?: string;
    instructions?: string;
    browserUrl?: string;
}

// Notification types
export interface Notification {
    id: string;
    userId: string;
    title: string;
    body: string;
    type: NotificationType;
    data?: Record<string, any>;
    read: boolean;
    createdAt: Date;
}

export type NotificationType =
    | 'order_status'
    | 'prescription_status'
    | 'promotion'
    | 'general';
