import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { findByOrderId, registrationView } from "@/lib/service";
import MockGateway from "@/components/MockGateway";

export const dynamic = "force-dynamic";

export default async function MockPay({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const { order_id } = await searchParams;
  const reg = order_id ? await findByOrderId(order_id) : null;
  if (!reg) notFound();
  if (reg.status === "PAID") redirect(`/payment/callback?order_id=${reg.order_id}`);
  const { event } = await registrationView(reg);
  const upi = `upi://pay?pa=${process.env.UPI_VPA || "kangeyamrekla@upi"}&pn=${encodeURIComponent("Kangeyam Rekla Registration")}&am=${Number(reg.amount).toFixed(2)}&cu=INR&tn=${reg.order_id}`;
  const qr = await QRCode.toDataURL(upi, { margin: 1, width: 240, color: { dark: "#0F172A" } });
  return <MockGateway orderId={reg.order_id} amount={Number(reg.amount)} eventNameTa={event.title_ta} eventNameEn={event.title_en} qr={qr} registrationId={reg.id} />;
}
