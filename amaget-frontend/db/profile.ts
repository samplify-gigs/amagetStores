export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export type Order = {
  id: string;
  product: string;
  date: string;
  amount: number;
  status: OrderStatus;
};

export type Address = {
  id: string;
  label: "Home" | "Office";
  name: string;
  line1: string;
  city: string;
  phone: string;
  isDefault: boolean;
};

// TODO: replace with real data (e.g. useAuth().user for the profile, and
// your own endpoints for orders and addresses).
export const mockUser = {
  firstName: "Samuel",
  lastName: "Jacob",
  email: "samuel.jacob@example.com",
  phone: "+234 806 123 4567",
  profileCompletion: 80,
};

export const mockOrders: Order[] = [
  { id: "AMG-10482", product: "HP Pavilion 15 Laptop", date: "12 Dec 2026", amount: 685000, status: "Processing" },
  { id: "AMG-10377", product: "Logitech MX Master 3S Mouse", date: "02 Dec 2026", amount: 78500, status: "Shipped" },
  { id: "AMG-10215", product: 'Samsung 27" Curved Monitor', date: "18 Nov 2026", amount: 192000, status: "Delivered" },
  { id: "AMG-10090", product: "Anker 20,000mAh Power Bank", date: "30 Oct 2026", amount: 34500, status: "Delivered" },
];

export const mockAddresses: Address[] = [
  { id: "1", label: "Home", name: "Samuel Jacob", line1: "12 Admiralty Way", city: "Lekki Phase 1, Lagos", phone: "+234 806 123 4567", isDefault: true },
  { id: "2", label: "Office", name: "Samuel Jacob", line1: "5 Allen Avenue", city: "Ikeja, Lagos", phone: "+234 806 123 4567", isDefault: false },
];

export const formatNaira = (n: number) => `₦${n.toLocaleString("en-NG")}`;