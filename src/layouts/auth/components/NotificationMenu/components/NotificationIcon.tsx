import {
  Icon,
  IconAlertCircleFilled,
  IconAlertTriangle,
  IconBuildings,
  IconChecks,
  IconClockHour8,
  IconFlag3,
  IconMail,
  IconNotification,
  IconOctagonMinus,
  IconUsersGroup,
  IconWalk,
  IconWifi,
} from '@tabler/icons-react';
export default function NotificationIcon({ icon }: { icon: string }) {
  if (!icon) return <IconNotification data-testid="tabler-icon-notification" />;
  const icons: { [key: string]: Icon } = {
    alert: IconAlertCircleFilled,
    clock: IconClockHour8,
    warning: IconAlertTriangle,
    flag: IconFlag3,
    walk: IconWalk,
    check: IconChecks,
    minus: IconOctagonMinus,
    mail: IconMail,
    user_group: IconUsersGroup,
    wifi: IconWifi,
    building: IconBuildings,
  };
  const Icon = icons[icon] || IconNotification;
  return <Icon data-testid={`tabler-icon-${icon || 'notification'}`} />;
}
