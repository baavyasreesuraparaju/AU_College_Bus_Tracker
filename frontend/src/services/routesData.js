// Predefined bus routes with exactly 6 key designated stops leading to Anurag University (Ghatkesar)
export const BUS_ROUTES = {
  // Bus #101 (ID: 1): Uppal -> Peerzadiguda -> Medipally -> Narapally -> Korremula -> Anurag University
  '1': {
    busNumber: '101',
    routeName: 'Uppal – Narapally – Anurag University',
    stops: [
      { id: 1, name: 'Uppal X Roads', lat: 17.4016, lng: 78.5597, landmark: 'Uppal Metro / Bus Depot' },
      { id: 2, name: 'Peerzadiguda X Road', lat: 17.4095, lng: 78.5830, landmark: 'NH-163 Junction' },
      { id: 3, name: 'Medipally Stop', lat: 17.4250, lng: 78.6055, landmark: 'Near Police Station' },
      { id: 4, name: 'Narapally Bus Stop', lat: 17.4385, lng: 78.6250, landmark: 'Warangal Highway' },
      { id: 5, name: 'Korremula X Road', lat: 17.4320, lng: 78.6430, landmark: 'Venkatapur Arch' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  },
  // Bus #103 (ID: 2): Secunderabad / Tarnaka -> Anurag University
  '2': {
    busNumber: '103',
    routeName: 'Secunderabad – Tarnaka – Habsiguda – Anurag University',
    stops: [
      { id: 1, name: 'Secunderabad Station', lat: 17.4344, lng: 78.5015, landmark: 'Gurudwara / Station' },
      { id: 2, name: 'Tarnaka X Roads', lat: 17.4285, lng: 78.5307, landmark: 'Tarnaka Metro' },
      { id: 3, name: 'Habsiguda Stop', lat: 17.4172, lng: 78.5478, landmark: 'Street No. 8' },
      { id: 4, name: 'Boduppal X Road', lat: 17.4120, lng: 78.5790, landmark: 'Boduppal Center' },
      { id: 5, name: 'Pocharam IT SEZ', lat: 17.4470, lng: 78.6650, landmark: 'Infosys Campus Gate' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  },
  // Bus #102 (ID: 3): ECIL -> Kushaiguda -> Nagaram -> Rampally -> Ghatkesar -> Anurag University
  '3': {
    busNumber: '102',
    routeName: 'ECIL – Kushaiguda – Nagaram – Rampally – Anurag University',
    stops: [
      { id: 1, name: "ECIL 'X' Roads", lat: 17.4719, lng: 78.5475, landmark: 'ECIL Bus Terminal' },
      { id: 2, name: 'Kushaiguda Market', lat: 17.4760, lng: 78.5660, landmark: 'Main Market X Road' },
      { id: 3, name: 'Nagaram X Road', lat: 17.4874, lng: 78.6012, landmark: 'Nagaram Center' },
      { id: 4, name: 'Rampally X Road', lat: 17.4697, lng: 78.6419, landmark: 'Rampally Junction' },
      { id: 5, name: 'Ghatkesar Town Junction', lat: 17.4508, lng: 78.6837, landmark: 'Railway Station Road' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  },
  // Direct busNumber keys for seamless fallback lookup
  '101': {
    busNumber: '101',
    routeName: 'Uppal – Narapally – Anurag University',
    stops: [
      { id: 1, name: 'Uppal X Roads', lat: 17.4016, lng: 78.5597, landmark: 'Uppal Metro / Bus Depot' },
      { id: 2, name: 'Peerzadiguda X Road', lat: 17.4095, lng: 78.5830, landmark: 'NH-163 Junction' },
      { id: 3, name: 'Medipally Stop', lat: 17.4250, lng: 78.6055, landmark: 'Near Police Station' },
      { id: 4, name: 'Narapally Bus Stop', lat: 17.4385, lng: 78.6250, landmark: 'Warangal Highway' },
      { id: 5, name: 'Korremula X Road', lat: 17.4320, lng: 78.6430, landmark: 'Venkatapur Arch' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  },
  '103': {
    busNumber: '103',
    routeName: 'Secunderabad – Tarnaka – Habsiguda – Anurag University',
    stops: [
      { id: 1, name: 'Secunderabad Station', lat: 17.4344, lng: 78.5015, landmark: 'Gurudwara / Station' },
      { id: 2, name: 'Tarnaka X Roads', lat: 17.4285, lng: 78.5307, landmark: 'Tarnaka Metro' },
      { id: 3, name: 'Habsiguda Stop', lat: 17.4172, lng: 78.5478, landmark: 'Street No. 8' },
      { id: 4, name: 'Boduppal X Road', lat: 17.4120, lng: 78.5790, landmark: 'Boduppal Center' },
      { id: 5, name: 'Pocharam IT SEZ', lat: 17.4470, lng: 78.6650, landmark: 'Infosys Campus Gate' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  },
  '102': {
    busNumber: '102',
    routeName: 'ECIL – Kushaiguda – Nagaram – Rampally – Anurag University',
    stops: [
      { id: 1, name: "ECIL 'X' Roads", lat: 17.4719, lng: 78.5475, landmark: 'ECIL Bus Terminal' },
      { id: 2, name: 'Kushaiguda Market', lat: 17.4760, lng: 78.5660, landmark: 'Main Market X Road' },
      { id: 3, name: 'Nagaram X Road', lat: 17.4874, lng: 78.6012, landmark: 'Nagaram Center' },
      { id: 4, name: 'Rampally X Road', lat: 17.4697, lng: 78.6419, landmark: 'Rampally Junction' },
      { id: 5, name: 'Ghatkesar Town Junction', lat: 17.4508, lng: 78.6837, landmark: 'Railway Station Road' },
      { id: 6, name: 'Anurag University', lat: 17.4193, lng: 78.6565, landmark: 'Main Campus Gate' }
    ]
  }
};

// Also support indexing by busNumber directly
export function getRouteForBus(busId, busNumber) {
  if (busId && BUS_ROUTES[String(busId)]) {
    return BUS_ROUTES[String(busId)];
  }
  if (busNumber) {
    const cleanNum = String(busNumber).replace(/[^0-9]/g, '');
    for (const key of Object.keys(BUS_ROUTES)) {
      if (BUS_ROUTES[key].busNumber === cleanNum) {
        return BUS_ROUTES[key];
      }
    }
  }
  return BUS_ROUTES['1'];
}
