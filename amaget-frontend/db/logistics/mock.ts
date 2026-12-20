// Use the exact values from your database enum.
export type DeliveryStatus = "pending" | "sent" | "delivered" | "not delivered";
export type AddressType = "home" | "office";

// TODO: match these field names to your delivery table / API response.
export type Delivery = {
  id: string;
  customerName: string;
  orderNumber: string;
  address: string;
  location: string;
  addressType: AddressType;
  status: DeliveryStatus;
  date: string; // ISO date, shown in Past Deliveries
};

// TODO: replace with today's deliveries assigned to the logged-in personnel.
// Set this to [] to preview the "no deliveries" empty state.
export const mockTodayDeliveries: Delivery[] = [
  {
    id: "1",
    customerName: "Chinedu Okafor",
    orderNumber: "AMG-10482",
    address: "12 Admiralty Way, Lekki Phase 1",
    location: "Lekki, Lagos",
    addressType: "home",
    status: "pending",
    date: "2026-12-20",
  },
  {
    id: "2",
    customerName: "Aisha Bello",
    orderNumber: "AMG-10477",
    address: "5 Allen Avenue, Opposite Computer Village",
    location: "Ikeja, Lagos",
    addressType: "office",
    status: "sent",
    date: "2026-12-20",
  },
  {
    id: "3",
    customerName: "Tunde Adeyemi",
    orderNumber: "AMG-10463",
    address: "22 Awolowo Road, Ikoyi",
    location: "Ikoyi, Lagos",
    addressType: "home",
    status: "sent",
    date: "2026-12-20",
  },
  {
    id: "4",
    customerName: "Ngozi Eze",
    orderNumber: "AMG-10451",
    address: "Plot 8, Adeola Odeku Street",
    location: "Victoria Island, Lagos",
    addressType: "office",
    status: "delivered",
    date: "2026-12-20",
  },
  {
    id: "5",
    customerName: "Emeka Nwosu",
    orderNumber: "AMG-10440",
    address: "3 Bode Thomas Street, Surulere",
    location: "Surulere, Lagos",
    addressType: "home",
    status: "not delivered",
    date: "2026-12-20",
  },
];

// TODO: replace with previously handled deliveries from your backend.
// Set to [] to preview the "no past deliveries" state.
export const mockPastDeliveries: Delivery[] = [
  {
    id: "p1",
    customerName: "Folake Adebayo",
    orderNumber: "AMG-10390",
    address: "14 Opebi Road",
    location: "Ikeja, Lagos",
    addressType: "home",
    status: "delivered",
    date: "2026-12-19",
  },
  {
    id: "p2",
    customerName: "Ibrahim Musa",
    orderNumber: "AMG-10388",
    address: "9 Herbert Macaulay Way",
    location: "Yaba, Lagos",
    addressType: "office",
    status: "delivered",
    date: "2026-12-19",
  },
  {
    id: "p3",
    customerName: "Grace Okoye",
    orderNumber: "AMG-10371",
    address: "27 Admiralty Road",
    location: "Lekki, Lagos",
    addressType: "home",
    status: "not delivered",
    date: "2026-12-18",
  },
  {
    id: "p4",
    customerName: "Segun Balogun",
    orderNumber: "AMG-10362",
    address: "6 Marina Street",
    location: "Lagos Island",
    addressType: "office",
    status: "delivered",
    date: "2026-12-17",
  },
  {
    id: "p5",
    customerName: "Amaka Obi",
    orderNumber: "AMG-10350",
    address: "18 Ajah Market Road",
    location: "Ajah, Lagos",
    addressType: "home",
    status: "delivered",
    date: "2026-12-16",
  },
  {
    id: "p6",
    customerName: "Yusuf Lawal",
    orderNumber: "AMG-10341",
    address: "4 Ikorodu Road",
    location: "Maryland, Lagos",
    addressType: "office",
    status: "not delivered",
    date: "2026-12-15",
  },
];

// TODO: replace with real-time events from your WebSocket (see DynamicIsland).
export const mockNotifications = [
  {
    id: "n1",
    message: "New delivery assigned: AMG-10482",
    time: "2m ago",
    read: false,
  },
  {
    id: "n2",
    message: "Customer updated the address for AMG-10463",
    time: "25m ago",
    read: false,
  },
  {
    id: "n3",
    message: "Dispatch: complete today's routes by 6 PM",
    time: "1h ago",
    read: true,
  },
];
