import Invite from "../../components/pages/Invite";

export default async function InvitePage({ params }: { params: Promise<{ groupCode: string }> }) {
  const { groupCode } = await params;
  return <Invite groupCode={groupCode} />;
}
