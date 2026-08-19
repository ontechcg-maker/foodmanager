import { Guest, GuestType } from '../types';

export interface PMSReservationItem {
  reservationCode: string;
  leadGuestName: string;
  adults: number;
  children: number;
  checkInDate: string;
  checkOutDate: string;
  unitOrRoom: string;
  mealPlanType?: 'apenas_cafe' | 'meia_pensao' | 'pensao_completa';
  specialRequests?: string;
}

export class PMSService {
  /**
   * Converte lote de reservas do PMS para a estrutura interna de hóspedes
   */
  static mapPMSToGuests(pmsReservations: PMSReservationItem[]): Guest[] {
    return pmsReservations.map(res => {
      const isGroup = res.adults >= 10;
      const isFamily = res.children > 0 || res.adults >= 3;
      const guestType: GuestType = isGroup ? 'grupo' : isFamily ? 'familia' : 'individual';

      return {
        id: `pms-${res.reservationCode}`,
        name: res.leadGuestName,
        adultsCount: res.adults,
        childrenCount: res.children,
        checkIn: res.checkInDate,
        checkOut: res.checkOutDate,
        roomNumber: res.unitOrRoom,
        guestType,
        notes: `Importado via PMS #${res.reservationCode}. Regime: ${res.mealPlanType || 'Padrão'}. ${res.specialRequests || ''}`,
        dietaryRestrictions: res.specialRequests?.toLowerCase().includes('lactose') ? ['Intolerância a Lactose'] :
                             res.specialRequests?.toLowerCase().includes('gluten') ? ['Sem Glúten'] : [],
        status: 'hospedado'
      };
    });
  }

  /**
   * Gera lote modelo de reservas simuladas vindas do PMS para demonstração de sincronização
   */
  static getMockPMSSyncData(): PMSReservationItem[] {
    return [
      {
        reservationCode: 'TOTVS-88912',
        leadGuestName: 'Grupo Agropecuária Cerrado Vivo (Convenção)',
        adults: 34,
        children: 0,
        checkInDate: '2026-08-22',
        checkOutDate: '2026-08-25',
        unitOrRoom: 'Alas 100 a 115 (Alojamento Premium)',
        mealPlanType: 'pensao_completa',
        specialRequests: 'Almoço e Jantar contratados no pacote de convenção'
      },
      {
        reservationCode: 'DESBR-44102',
        leadGuestName: 'Família Castro & Bittencourt',
        adults: 6,
        children: 3,
        checkInDate: '2026-08-22',
        checkOutDate: '2026-08-24',
        unitOrRoom: 'Casa da Colina 02',
        mealPlanType: 'meia_pensao',
        specialRequests: '1 hóspede celíaco (sem glúten)'
      },
      {
        reservationCode: 'CLOUDB-9923',
        leadGuestName: 'Dr. Fernando Vasconcelos',
        adults: 2,
        children: 0,
        checkInDate: '2026-08-22',
        checkOutDate: '2026-08-26',
        unitOrRoom: 'Chalé Romântico 04',
        mealPlanType: 'apenas_cafe',
        specialRequests: 'Lua de Mel'
      }
    ];
  }
}
