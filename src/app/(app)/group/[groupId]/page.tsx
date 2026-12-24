import React from "react";
import GroupComponent from "@/src/app/components/pages/Group";

const GroupPage = async ({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) => {
  const { groupId } = await params;

  return <GroupComponent param={groupId} />;
};

export default GroupPage;
