import CreateTrip from "@/src/app/components/pages/CreateTrip";

export default async function CreateTripPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <CreateTrip groupId={groupId} />;
}
