import React from 'react';
import ProfileSettingsCard from './ProfileSettingsCard';
import PeopleYouMayKnow from './PeopleYouMayKnow';

export default function ProfileSidebar() {
  return (
    <aside className="flex w-full flex-col gap-6">
      <ProfileSettingsCard />
      <PeopleYouMayKnow />
    </aside>
  );
}