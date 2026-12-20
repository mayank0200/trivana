import { PropertyDetailView } from "@/components/PropertyDetailView";

export default async function VillaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PropertyDetailView id={id} />;
}
