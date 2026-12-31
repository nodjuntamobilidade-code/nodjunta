import { colors } from '../theme/colors';

type TripStatusInfo = {
  label: string;
  color: string;
};

const statuses: Record<string, TripStatusInfo> = {
  pending: {
    label: 'À espera de motorista',
    color: colors.warning,
  },
  accepted: {
    label: 'Motorista atribuído',
    color: colors.primaryText,
  },
  in_progress: {
    label: 'Viagem em andamento',
    color: colors.primaryText,
  },
  completed: {
    label: 'Viagem concluída',
    color: colors.success,
  },
  cancelled: {
    label: 'Viagem cancelada',
    color: colors.danger,
  },
};

export function getTripStatus(
  status: string
): TripStatusInfo {
  return statuses[status] ?? {
    label: 'Estado desconhecido',
    color: colors.textSecondary,
  };
}
