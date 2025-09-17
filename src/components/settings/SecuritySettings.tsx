import React from 'react';
import { SecuritySettingsTabbed } from './security';

interface SecuritySettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  changeActiveSection: (section: string) => void;
}

export default function SecuritySettings({ settings, updateSetting, changeActiveSection }: SecuritySettingsProps) {
  return (
    <SecuritySettingsTabbed
      settings={settings}
      updateSetting={updateSetting}
      changeActiveSection={changeActiveSection}
    />
  );
} 