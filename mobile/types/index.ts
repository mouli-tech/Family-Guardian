export type MemberRole = "shopper" | "approver";
export type ApprovalPolicy = "any_one_approves" | "all_must_approve";
export type PlatformSource = "flipkart" | "amazon";
export type RequestStatus = "pending" | "approved" | "rejected" | "timed_out";
export type Decision = "approve" | "reject";

export interface User {
  id: string;
  phone: string;
  name: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface ApprovalRequest {
  id: string;
  family_id: string;
  shopper_id: string;
  product_name: string;
  product_price: number;
  product_image_url: string | null;
  product_url: string;
  platform: PlatformSource;
  status: RequestStatus;
  created_at: string;
  resolved_at: string | null;
  timeout_at: string;
}

export interface Family {
  id: string;
  name: string;
  created_by: string;
  invite_code: string | null;
  created_at: string;
}

export interface FamilyMember {
  id: string;
  user_id: string;
  role: MemberRole;
  joined_at: string;
  user_name: string | null;
  user_phone: string | null;
}

export interface FamilySettings {
  approval_policy: ApprovalPolicy;
  timeout_minutes: number;
  auto_approve_threshold: number | null;
  daily_spending_limit: number | null;
}

export interface WSMessage {
  type:
    | "new_request"
    | "response_received"
    | "request_resolved"
    | "pong";
  request_id?: string;
  status?: string;
  product_name?: string;
  product_price?: number;
  product_image_url?: string;
  platform?: string;
  decision?: string;
  comment?: string;
  current_status?: string;
  approver_id?: string;
  shopper_id?: string;
}
