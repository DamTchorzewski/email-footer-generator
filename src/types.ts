export type Variant = "full" | "no-photo" | "text";

export interface SignatureData {
  firstName: string;
  lastName: string;
  position: string;
  email: string;
  phone: string;
  mobile: string;
  photo: string;
  variant: Variant;
}
